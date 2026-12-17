---
id: T009
title: Update the fixture readings and re-derive the three measurement input records
wave: 9
status: done
deps: [T008]
agent: build_T009
base: 31a1fd1c06317b33e50131942173bfb6e5333107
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
- 2026-12-17: M081 T009 updated the fixture readings and re-derived the three measurement input records through their own armed writers at head 29c5948d (on gsd-path/M081). Records before → after, each with the head it was captured at: `research/raw/m076-story-gap-inputs.json` 3825 bytes, sha256 132148bbf7ab35f232606337ddba60f0d8bb047cdf2002a4546e19a91404721e → 3825 bytes, sha256 ddf0cb9bb261e05d337551964ee98d88e8e84892ec03510798964a335fad679d at capture.head f76befa78cf3ef1e8f2d6ac48defc4975e1723f3 (M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs), moved readings panelSurfaces 40 → 41, loaderKeys 40 → 41, orderedPaths 50 → 51, bundle milestone M079 75.95 kB / 611.39 kB ceiling → M081 75.97 kB / 611.41 kB ceiling, story-gap grep matches 271 → 278 at exit 0 with storyFiles 11, digestRows 204 and the other readings unchanged; `research/raw/m077-story-explain-inputs.json` 5488 bytes, sha256 fa16f6f41036145a9b6c0d494b627feedee623c22f02f650e49156f40d011df4 → 5488 bytes, sha256 a0b0540a282ebdc17eb8455ad2c192568f2cbbc781977ecfd2cdb84b60f97e5a at capture.head 07e55c233c9d5c9ce69589a8a521271bd4e9150e (M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs), moved readings panelSurfaces 40 → 41, loaderKeys 40 → 41, orderedPaths 50 → 51, bundle milestone M079 75.95 kB / 611.39 kB ceiling → M081 75.97 kB / 611.41 kB ceiling, recordingsRows 41 → 44, story-explain grep matches 1020 → 1029 at exit 0 with storyFiles 11 and the other readings unchanged; `research/raw/m078-ds-story-inputs.json` 6786 bytes, sha256 351eccb8e1c668b3e0369d03bfcccfb84f360942ee033ae072bb45278b54cd2f → 6786 bytes, sha256 b2d744a97ec666ee609b83acc3cd24bb6c49eae290813fcf15b9637798a87e54 at capture.head 839fc320d1f792216e347daf35b16df77a3deaf6 (M078_CAPTURE=1 node --experimental-strip-types --test scripts/ds-story-inputs.test.mjs), moved readings panelSurfaces 40 → 41, bundle milestone M079 75.95 kB / 611.39 kB ceiling → M081 75.97 kB / 611.41 kB ceiling, recordingsRows 41 → 44, pinSuites[7] `scripts/panel-copy.test.mjs` sha256 f87052421788029b6b6550bb7f3bcdb0f7aaccbbbea5cea69cecb09c36d488cd → c9bab50712e0c7e9c7b2eecc36a8ee081265f5f28892bc8808a89be4d065a892, with the pre-milestone provenance block still frozen at its capture.head. A second armed run of each writer moved no byte — each armed run reported "nothing moved, nothing written" and the idempotence lines read 6786 bytes sha256 b2d744a97ec666ee609b83acc3cd24bb6c49eae290813fcf15b9637798a87e54, 3825 bytes sha256 ddf0cb9bb261e05d337551964ee98d88e8e84892ec03510798964a335fad679d and 5488 bytes sha256 a0b0540a282ebdc17eb8455ad2c192568f2cbbc781977ecfd2cdb84b60f97e5a — and the unarmed runs are green. The fixed readings moved honestly in `scripts/story-gap-inputs.test.mjs` (grep matches 271 → 278), `scripts/ds-story-inputs.test.mjs` (41 surfaces, M081 75.97 kB / 611.41 kB, recordingsRows 44), `scripts/showcase-stories-inputs.test.mjs` (its record's bytes stay unchanged at 24720 bytes, sha256 92354fb53262484465fad6742314bb413124aa04673941a79c29c8b064152cb2; the rows added after capture.head are now its own row, the m080-verdict-claims row and this milestone's three new rows, and the beside-own equation is headManifest.length + 4), `scripts/ds-story-mutants.test.mjs` and `scripts/ds-panel-unchanged.test.mjs` (41 surfaces, M081 75.97 kB, 611.41 kB ceiling, mutant count 42 read against 41), `scripts/prompt-capability-unchanged.test.mjs` (41/41/51 counts, M061 counts 41/41/51, M081 75.97 kB, 611.41 kB ceiling = 611,410 B, measured 611,406 B, M081 share 0.02 kB over the M079 75.95 kB earlier move), and `scripts/showcase-panel-unchanged.test.mjs` applies this milestone's declared M081 panel move (the one `defer-payload-cost` surface and loader key, orderedPaths 51, M081 75.97 kB at the 611.41 kB ceiling) to the frozen record's panelPins while its record `research/raw/m080-showcase-stories-inputs.json` stays byte-identical; `scripts/story-explain-inputs.test.mjs` spells none of those readings itself and carries them in its re-derived record. No other assertion, pin or exclusion was weakened, no tolerance or budget widened, no record hand-edited, no product source, fixture, manifest or configuration touched, no dependency installed and `extension/panel/index.html` was not rebuilt or modified. Test counts at this head: `scripts/story-gap-inputs.test.mjs` 13 armed / 12 unarmed, `scripts/story-explain-inputs.test.mjs` 15 armed / 14 unarmed, `scripts/ds-story-inputs.test.mjs` 14 armed / 13 unarmed, `scripts/showcase-stories-inputs.test.mjs` 24, `scripts/ds-story-mutants.test.mjs` 22, `scripts/ds-panel-unchanged.test.mjs` 10, `scripts/prompt-capability-unchanged.test.mjs` 15, `scripts/showcase-panel-unchanged.test.mjs` 14, `scripts/story-gap.test.mjs` 42, `scripts/story-gap-mutants.test.mjs` 32, `scripts/story-explain.test.mjs` 32, `scripts/story-explain-mutants.test.mjs` 27, `scripts/defer-payload-unchanged.test.mjs` 19, `scripts/defer-payload-cost-inputs.test.mjs` 18, `scripts/defer-payload-record-shape.test.mjs` 12, `scripts/m081-verdict-claims.test.mjs` 16, the other declared verdict-claims and record suites re-run green, and the panel app target ran 47 files / 531 tests with `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` 63 tests all passing. Real mutants reddened each updated suite and restored byte-identically: `scripts/story-gap-inputs.test.mjs` 278 → 277 red 12/1 restored sha256 19c8c9d2dd3461d0a73e17150f22286e0b224e7b0aa6324634ecfb3bb6a4846a before and after; `scripts/story-explain-inputs.test.mjs` 11 → 10 red 14/1 restored 0cee5d2d34a3ff052cc34c061c931d2325134fc0f399558ad75e4d06fd574d3c before and after; `scripts/ds-story-inputs.test.mjs` 41 → 40 red 13/1 restored 4a502f5f7db633383c8847ff7edab506bb5fc810406672e3a76f27fdb2705faf before and after; `scripts/showcase-stories-inputs.test.mjs` + 4 → + 1 red 24/1 restored e73c5e7eecbf890a3bbddeb447b4fab799ebcf5d900e2e8a6583405097c0f370 before and after; `scripts/ds-story-mutants.test.mjs` expected 41 → 40 red 22/6 restored abef7e1aeea2c9cff189a9b920ddfd57af7d88fc83186242d4c3e05fd0b212af before and after; `scripts/ds-panel-unchanged.test.mjs` expected 41 → 40 red 10/4 restored efbd9053ce56eeb675f5649265170d2f1fa297d05a21735bdebc28c9c8c7b027 before and after; `scripts/prompt-capability-unchanged.test.mjs` expected 41 → 40 red 15/2 restored e9da8b1841f73d3abbc82a8e5c911bfde3c833d774cbab8acc9230c171283467 before and after; `scripts/showcase-panel-unchanged.test.mjs` expected + 1 → + 2 red 14/13 restored b8aa7d01c85949bae85e8cc241a7e34e45fa3b8325276cb3cdfbb7b1298fff9e before and after. The literal Verify ran M078_CAPTURE=1 `scripts/ds-story-inputs.test.mjs` (14 tests), M076_CAPTURE=1 `scripts/story-gap-inputs.test.mjs` (13 tests), M077_CAPTURE=1 `scripts/story-explain-inputs.test.mjs` (15 tests), `npm run check` (exit 0, gate:fix-record 0 findings) and npx prettier --check on every touched suite and the three re-derived records, which printed "All matched files use Prettier code style!".
- Landed paths: `scripts/story-gap-inputs.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `research/raw/m076-story-gap-inputs.json`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m078-ds-story-inputs.json`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `scripts/recordings-manifest.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/m081-verdict-claims.test.mjs` — each is read from this tree, ready.
