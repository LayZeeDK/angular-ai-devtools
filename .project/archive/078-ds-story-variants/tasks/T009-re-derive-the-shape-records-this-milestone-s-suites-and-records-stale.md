---
id: T009
title: Re-derive the shape records this milestone's suites and records stale
wave: 9
status: done
deps: [T008]
agent: build_T009
base: ba41f7bd5cd36bdd9718c696c2d289a8813f288b
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - research/raw/m044-gate-shapes.json
  - research/raw/m055-record-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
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
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m078-ds-story-inputs.json
---

# T009 — Re-derive the shape records this milestone's suites and records stale

## Context

Three records this repository keeps pin counts this milestone moved, and none is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this
milestone's new suites — the measurement suite, the variants suite, the Storybook application suite,
the panel-unchanged suite, the mutants suite and the census suite — and it cites lines of the gate
stages it measures. Its armed capture refuses a run whose task Logs carry no claim yet, so this
task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/` —
plus this milestone's new suites and its new records — and it cites lines of the M044 record, so it
is re-derived after that record and not before.

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every measured record on disk and re-derives every citation and artefact
path it resolves, so the new records and new suites move its map and its counts; it pins the head it
was captured at in its own `capture.head`, so it is re-derived at this head after the other two.

All three are tracked-head records, so re-deriving them at this head is what makes them current, and a
second armed run of each must move no byte. T007 landed the manifest row and T008 updated the two
fixture suites and their records; T010 re-derives the stability record, which reads these shape
records, and runs the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: the three records re-derived at this
  head, each byte-stable on a second armed run, and no record hand-edited.
- `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` re-derives
  `research/raw/m044-gate-shapes.json` at this head; run it a second time armed and confirm no byte
  moved, then run the suite unarmed and confirm it is green with its `SUITE_DIFF_REASONS` rows for
  this milestone's new suites in place.
- `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`
  re-derives `research/raw/m059-record-shapes.json` at this head, after the M044 record, for the same
  reason; a second armed run moves no byte and the unarmed run is green with its citations of the M044
  record resolving.
- `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` re-derives
  `research/raw/m055-record-shapes.json` at this head, after both shape records, for the same reason; a
  second armed run moves no byte and the unarmed run is green with its map carrying the new records
  and its citations resolving.
- Re-run the suites that read these records — `scripts/teardown-leak.test.mjs` among them — so a moved
  count reddens here rather than in the project verify.
- Touch no product source, no dependency, no manifest row and no other record;
  `extension/panel/index.html` is not rebuilt by this task's Verify and is not declared.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived at this head by
   `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`; a second armed run moves no byte and
   the unarmed run is green; its suite enumeration includes this milestone's new suites and its
   capture is at this landing's head; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for each new suite.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the new suites and
   the new records, and its citations of the M044 record resolve at this head.
3. `research/raw/m055-record-shapes.json` is re-derived at this head, after both shape records, by
   `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`; a second armed run moves no byte
   and the unarmed run is green; its map carries the new records and every citation and artefact path
   resolves.
4. None of the three records is hand-edited and no suite, count, pin or tolerance is weakened to reach
   the green; the suites that read them are re-run green.
5. The Verify runs the three armed captures in dependency order, the unarmed transports and
   `scripts/teardown-leak.test.mjs`, `npm run check` and `npx prettier --check` on every touched file;
   the Log records each record's bytes and sha256 before and after and the head each was captured at.

## Verify

```bash
M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json research/raw/m055-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs scripts/tutor-record-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M078's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, and that no record was hand-edited.
- 2026-12-16: task reset to pending — plan-files requires research/raw/m077-story-explain-inputs.json declared by T009
- 2026-12-16: task reset to pending — plan-files requires research/raw/m078-ds-story-inputs.json declared by T009
- T009 claim, written before the armed captures at head 0d155fefe0461775039e8da2ef79be2c9a747425 on branch gsd-path/M078: the three tracked-head shape records are re-derived by their own armed writers only, in dependency order - research/raw/m044-gate-shapes.json by M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs, then research/raw/m059-record-shapes.json by M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs, then research/raw/m055-record-shapes.json by M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs - each byte-stable on a second armed run, and no record hand-edited. Bytes and sha256 before: m044 324745 bytes sha256 28d468b0fbf2e3d1539bea9be7ecde6c4d66048b02daf4b89244984d92b10659; m059 59302 bytes sha256 7e4c395b07ab58898f1cc6a31f728ed412937ff8bcd10fd4c0940ee140d6f5cf; m055 309690 bytes sha256 4e1ac1900f15cee210769b2e2487f39c142d7b13beee3ecd6039ba56fadc2f78.
- T009 result at head 0d155fefe0461775039e8da2ef79be2c9a747425 (branch gsd-path/M078): the three shape records were re-derived by their own armed writers only, in dependency order, each byte-stable on a second armed run, and no record was hand-edited. research/raw/m044-gate-shapes.json (armed M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs; this record carries no capture.head field, its capture.at is 2026-12-16T07:01:29.377Z, captured at head 0d155fefe0461775039e8da2ef79be2c9a747425): 324745 bytes sha256 28d468b0fbf2e3d1539bea9be7ecde6c4d66048b02daf4b89244984d92b10659 -> 345233 bytes sha256 5f19d2ca15440360696734404b8876e03feb45fdc16b0902569b2f3840a2e3a0; second armed run: nothing moved, nothing written, 345233 bytes sha256 5f19d2ca15440360696734404b8876e03feb45fdc16b0902569b2f3840a2e3a0 before and after; unarmed 40 tests pass. Counts it now carries: archiveReferences 245 references in 247 suites of 461 listed files (archived-by-the-move 24, deliberate-archive-read 29, undecided 192); fixRecord 63 changed paths, 7 task logs, 6 claims; suiteDiff 277 suites examined, 129 differing (21 edited, 108 added), 198 assertion lines removed of which 198 re-cut and 0 dropped, the six new M078 suites (scripts/ds-story-inputs.test.mjs, scripts/ds-story-variants.test.mjs, scripts/ds-storybook-app.test.mjs, scripts/ds-panel-unchanged.test.mjs, scripts/ds-story-mutants.test.mjs, scripts/m078-verdict-claims.test.mjs) each carrying its SUITE_DIFF_REASONS row; wholeTree 277 suites with 3720 test declarations in 521 groups. research/raw/m059-record-shapes.json (armed M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs; capture.head 0d155fefe0461775039e8da2ef79be2c9a747425): 59302 bytes sha256 7e4c395b07ab58898f1cc6a31f728ed412937ff8bcd10fd4c0940ee140d6f5cf -> 59302 bytes sha256 0400a789e33cef223d9c86d20a9698bd74751ed984c81ac10dc7d4e5ad2b59ad; second armed run: nothing moved, nothing written, 59302 bytes sha256 0400a789e33cef223d9c86d20a9698bd74751ed984c81ac10dc7d4e5ad2b59ad before and after; unarmed 13 tests pass. Counts it now carries: 54 extension modules, 203 suites and 188 records; 37 citations all resolved, its citation of the M044 record at line 4218 resolved. research/raw/m055-record-shapes.json (armed M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs; head and capture.head 0d155fefe0461775039e8da2ef79be2c9a747425): 309690 bytes sha256 4e1ac1900f15cee210769b2e2487f39c142d7b13beee3ecd6039ba56fadc2f78 -> 309690 bytes sha256 43e15f7c0b84b858bf2a5a34e8c11bde2ca47baff35274b78c01faf55165c303; second armed run: nothing moved, nothing written, 309690 bytes sha256 43e15f7c0b84b858bf2a5a34e8c11bde2ca47baff35274b78c01faf55165c303 before and after; unarmed 19 tests pass. Map it now carries: 47 records, 38 verdict-claims records holding 172 claims, 9 surface records, 17 claims, 2 records named outside the map and 5 break rows, 24 distinct artefact paths of 60 present with 0 unresolved. Each record reddens on a planted mutant in its own suite and was restored byte-identically (sha256 equal before and after the restore). Suites that read the three records re-run green: gate-integrity and teardown-leak 58 tests pass, locale-correctness-shapes, navigation-blocking, recordings-manifest, tutor-answer and tutor-signals-shapes 94 tests pass, the declared closure 158 tests pass. Two honest notes: the re-derived shape records move the story-explain git grep count 854 -> 855, so the fixture record scripts/story-explain-inputs.test.mjs writes is stale again after this task and is left untouched for T010, which is the task the plan gives re-deriving the two story fixture records after these shape records; scripts/ds-story-inputs.test.mjs was already red at this base because scripts/recordings.json gained the m078-verdict-claims row in T007 (38 rows including this record own row, derived recordingsRows 37 against a hardcoded 36), which is outside T009 files and was not touched.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `research/raw/m044-gate-shapes.json`, `research/raw/m055-record-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m077-story-explain-inputs.json`, `research/raw/m078-ds-story-inputs.json` — each is read from this tree, ready.
