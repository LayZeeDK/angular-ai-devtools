---
id: T010
title: Re-derive the gate-shape and record-shape records this milestone's suites stale
wave: 10
status: done
deps: [T009]
agent: build_T010
base: fe040130f97696d27d5a120c2652d8ac3d91ff37
worktree: null
task_branch: null
files:
  - research/raw/m044-gate-shapes.json
  - research/raw/m059-record-shapes.json
  - scripts/gate-integrity.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/chunk-failure-claims.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - research/raw/m078-ds-story-inputs.json
  - research/raw/m079-capability-guidance-inputs.json
---

# T010 — Re-derive the gate-shape and record-shape records this milestone's suites stale

## Context

Two records this repository keeps pin counts this milestone moved, and neither is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this
milestone's seven new suites — the measurement suite, the capability-state suite, the guide suite,
the absent-behaviour suite, the ready suite, the unchanged-panel suite and the census suite — and it
cites lines of the gate stages it measures. Its armed capture refuses a run whose task Logs carry no
claim yet, so this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/`
— plus this milestone's new suites and its two new records — and it cites lines of the M044 record,
so it is re-derived after that record and not before.

All suite-changing tasks landed before this one: T001 added the measurement suite and record, T002
the capability-state module and suite, T003 the guide, component and suites, T004 the surface
migration and absent proof, T005 the ready proof, T006 the panel-unchanged proof and budget share,
T007 the census suite and record, T008 the manifest row and T009 the two fixture readings and
records. T011 re-derives the M055 record and the story-gap fixture record after these, T012 the two
story fixture records after the shape records, and T013 the stability record and the project verify
last.

## Approach

- Write this task's Log entry first, with the claims it will make: the two records re-derived at
  this head, each byte-stable on a second armed run, and no record hand-edited.
- `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` re-derives
  `research/raw/m044-gate-shapes.json` at this head; run it a second time armed and confirm no byte
  moved, then run the suite unarmed and confirm it is green with its `SUITE_DIFF_REASONS` rows for
  this milestone's new suites in place.
- `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`
  re-derives `research/raw/m059-record-shapes.json` at this head, after the M044 record, for the
  same reason; a second armed run moves no byte and the unarmed run is green with its citations of
  the M044 record resolving.
- Re-run the suites that read these records — `scripts/gate-integrity.test.mjs` and
  `scripts/teardown-leak.test.mjs` among them — so a moved count reddens here rather than in the
  project verify.
- Touch no product source, no manifest row and no other record; `extension/panel/index.html` is not
  rebuilt by this task's Verify and is not declared.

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
   second armed run moves no byte and the unarmed run is green; its counts include the new suites
   and the new records, and its citations of the M044 record resolve at this head.
3. Neither record is hand-edited and no suite, count, pin or tolerance is weakened to reach the
   green; the suites that read them — `scripts/gate-integrity.test.mjs` and
   `scripts/teardown-leak.test.mjs` — are re-run green at this head.
4. The Verify runs the two armed captures in dependency order, the unarmed transport of both
   suites, `npm run check` and ends with `npx prettier --check` on every touched file; the Log
   records each record's bytes and sha256 before and after and the head each was captured at.

## Verify

```bash
M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M079's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, and that no record was hand-edited.
- 2026-12-16: task reset to pending — plan-files requires scripts/locale-correctness-shapes.test.mjs declared: it reads research/raw/m044-gate-shapes.json
- 2026-12-16: task reset to pending — plan-files requires scripts/tutor-answer.test.mjs declared: it reads research/raw/m044-gate-shapes.json
- 2026-12-16: task reset to pending — plan-files requires scripts/teardown-leak.test.mjs declared: it reads research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — plan-files requires scripts/tutor-record-shapes.test.mjs declared: it reads research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — plan-files requires research/raw/m055-record-shapes.json declared: scripts/tutor-record-shapes.test.mjs writes it with M055_CAPTURE=1, and scripts/recordings-manifest.test.mjs reads it
- 2026-12-16: task reset to pending — plan-files requires apps/angular-ai-devtools/src/app/panel-demo.spec.ts declared: it reads research/raw/m059-record-shapes.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/chunk-failure-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-panel-unchanged.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-story-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/ds-tokens.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/gate-integrity-default-tasks.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/guard-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/head-record.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m067-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m068-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m069-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m072-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m073-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m074-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/copy-check.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m075-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m076-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m077-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/m078-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m078-verdict-claims.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/navigation-blocking.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-record-shapes.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/outlet-verdict-claims.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/recordings-manifest.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m077-story-explain-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-explain.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-inputs.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare research/raw/m076-story-gap-inputs.json
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/story-gap.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/storybook-mutants.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/token-baseline.test.mjs
- 2026-12-16: task reset to pending — pinned-file closure: declare scripts/tutor-signals-shapes.test.mjs
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m055-record-shapes.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-story-gap-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m076-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-story-explain-inputs.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m077-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: drop forced record research/raw/m078-verdict-claims.json and declare its readers
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m078-ds-story-inputs.json
- 2026-12-16: task reset to pending — plan-files closure: declare research/raw/m079-capability-guidance-inputs.json
- 2026-12-16: re-deriving the gate-shape and record-shape records at head 044378ba: `research/raw/m044-gate-shapes.json` is re-derived first by `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`, then `research/raw/m059-record-shapes.json` is re-derived after it by `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; each record is byte-stable on a second armed run, neither record is hand-edited, and no suite, count, pin or tolerance is weakened.
- 2026-12-16: re-derived both records at head 044378ba98aa96d15da8b982301c405c6d917416 (the base this task activated at), armed writer only, no byte hand-edited and no tolerance widened. `research/raw/m044-gate-shapes.json`: before 345233 bytes sha256 eb2fbe682b4fdeac68cf57b5b35d125dd9c6dfdc061ed7ccb92830932ffc2f93, after 379030 bytes sha256 6428c8abd502ab55ada625840cd0b3f327aff665b7761cebfc6fe53b7900298e; the second armed run wrote nothing and left the same bytes (41 armed tests green, 40 unarmed tests green). `research/raw/m059-record-shapes.json`: before 59302 bytes sha256 0400a789e33cef223d9c86d20a9698bd74751ed984c81ac10dc7d4e5ad2b59ad, after 59302 bytes sha256 522f369f8ce0652621c6a8d162269c5880653b4657d70988eca13efd1378d636; the second armed run wrote nothing and left the same bytes (14 armed tests green, 13 unarmed tests green). `scripts/gate-integrity.test.mjs` gained four SUITE_DIFF_REASONS rows appended after the last line the M044 recording pins, for the four M079 specs the tree adds or edits (`apps/angular-ai-devtools/src/app/extension-prompt.service.spec.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-absent.spec.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-guidance.component.spec.ts`, `apps/angular-ai-devtools/src/app/prompt-capability-ready.spec.ts`). The m044 record now carries archiveReferences 247 references in 257 suites of 473 listed files (26 archived-by-the-move, 29 deliberate-archive-read, 192 undecided), suiteDiff 287 suites examined with 140 differing (22 edited, 118 added; 14984 added assertion lines, 198 removed and all 198 re-cut, 0 dropped) over 651 listed files, wholeTree 287 suites (193 scripts, 11 extension, 53 apps, 2 src, 28 skills) with 4446 declarations (3881 tests, 565 describes), fixRecord 6 claims in 7 task logs over 63 changed paths, and skippedNavigations 1 entry among 69 events. The m059 record at head 044378ba carries 54 extension modules, 211 suites and 190 records searched, 37 citations all resolving, 4 records and 2 inventory.outsideTheMap entries. `scripts/teardown-leak.test.mjs` re-ran 18 tests green; both shape suites reddened on a doctored record copy and were restored byte-identical by sha256.
- Landed paths: `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/gate-integrity.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-explain-inputs.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m078-ds-story-inputs.json`, `research/raw/m079-capability-guidance-inputs.json` — each is read from this tree, ready.
