---
id: T007
title: Re-derive the shape records this milestone's suites and records stale
wave: 7
status: done
deps: [T006]
agent: build_T007
base: a6b8d7fa5cfbca5a16114036941250aaf8e20caf
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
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
---

# T007 — Re-derive the shape records this milestone's suites and records stale

## Context

Three records this repository keeps pin counts this milestone moved, and none is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus this
milestone's new suites — the measurement suite, the join suite, the mutants suite, the census suite
and the component spec — and it cites lines of the gate stages it measures. Its armed capture
refuses a run whose task Logs carry no claim yet, so this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/` —
plus this milestone's one new extension module, its new suites and its two new records — and it
cites lines of the M044 record, so it is re-derived after that record and not before.

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every measured record on disk and re-derives every citation and artefact
path it resolves, so the new records and new suites move its map and its counts; it pins the head it
was captured at in its own `capture.head`, so it is re-derived at this head after the other two.

All three are tracked-head records, so re-deriving them at this head is what makes them current, and a
second armed run of each must move no byte. T006 landed the manifest row and `scripts/recordings.json`;
T008 re-derives the stability record, which reads these shape records, and runs the project verify
last.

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
   second armed run moves no byte and the unarmed run is green; its counts include the one new
   extension module, the new suites and the two new records, and its citations of the M044 record
   resolve at this head.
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

- pending — sliced by the planner at M077's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, and that no record was hand-edited.
- T007 claims, at head `4a78c60fa7fc6000200a03efe4ece93d5df482e9`: the three shape records `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json` and `research/raw/m055-record-shapes.json` re-derived at this head in that dependency order with their own armed writers (`M044_CAPTURE=1`, `M059_CAPTURE=1`, `M055_CAPTURE=1`), each byte-stable on a second armed run and unchanged by an unarmed run, no record hand-edited, and no suite, count, pin or tolerance weakened.
- T007 done at head `4a78c60fa7fc6000200a03efe4ece93d5df482e9`; no record was hand-edited and no suite, count, pin or tolerance was weakened. Re-derived in dependency order with each record's own armed writer only: `research/raw/m044-gate-shapes.json` 306250 bytes sha256 `9a3bf02cfd7390c318680ee8f7a49b5df1d603bee2c12b8524d06ddd652fc2c4` before → 324745 bytes sha256 `28d468b0fbf2e3d1539bea9be7ecde6c4d66048b02daf4b89244984d92b10659` after, by `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` (armed 41/41 pass; second armed run "nothing moved, nothing written" at the same 324745 bytes and sha256; unarmed 40/40 green and bytes unchanged). Its derivation ran at HEAD `4a78c60f`; this record has no `capture.head` field (the M076 T007 note recorded the same), its `capture.at` is the instant `2026-12-16T01:26:09.107Z` (was `2026-12-15T20:13:41.659Z`), and its `suiteDiff.baseline` is still the measured head `d94502d1` the intent names. It now enumerates 241 suites of 448 listed files and 242 `.project` references (archived-by-the-move 24, deliberate-archive-read 29, undecided 189; was 236/441/238 and 24/29/185); `suiteDiff.examined` 271 (was 266) with 123 differing (21 edited, 102 added; was 118), 198 removed assertion lines all 198 re-cut and 0 dropped, 13202 added assertion lines; `wholeTree` 271 suites (scripts 180, extension 11, apps 50, src 2, skills 28; was 266) with 3629 tests, 506 describes and 4135 declarations (was 3523/488/4011); its suite enumeration carries this milestone's new suites, including `scripts/story-explain-inputs.test.mjs`, `scripts/story-explain.test.mjs`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/story-explain-mutants.test.mjs` and `scripts/m077-verdict-claims.test.mjs`, each with its `SUITE_DIFF_REASONS` row already in place. `research/raw/m059-record-shapes.json` 59302 bytes sha256 `7d9c6e47e155c05767954700a12ea33df699b17d7c6463dafe525788c3123b93` before → 59302 bytes sha256 `7e4c395b07ab58898f1cc6a31f728ed412937ff8bcd10fd4c0940ee140d6f5cf` after, by `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` (armed 14/14 pass; second armed run "nothing moved, nothing written" at the same sha256; unarmed 13/13 green and bytes unchanged), head and `capture.head` `4a78c60fa7fc6000200a03efe4ece93d5df482e9` (capturedAt carried `2026-11-22T00:27:11.118Z`); its scan counts include the one new extension module and the new suites and records — `extension/*.js` 54 (was 53), `scripts/*.mjs` 196 (was 192), `research/raw/*.json` 186 (was 184), every needle count 0. `research/raw/m055-record-shapes.json` 309690 bytes sha256 `2a383e33776a510e692f6b0382f1bfacd030603e2df530a96a3e0058ac1acfac` before → 309690 bytes sha256 `4e1ac1900f15cee210769b2e2487f39c142d7b13beee3ecd6039ba56fadc2f78` after, by `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` (armed 19/19 pass; second armed run "nothing moved" and 19/19 pass at the same sha256; unarmed 19/19 green and bytes unchanged), head and `capture.head` `4a78c60fa7fc6000200a03efe4ece93d5df482e9` (was `a800d58f`). Honest note on its map: the derivation subtracts records held by their own census and outside-the-map records by the suite's own rule, so `research/raw/m077-verdict-claims.json` is subtracted as census-held and `research/raw/m077-story-explain-inputs.json` is neither a verdict-claims nor a surface record; the measured map therefore still carries the 38 verdict-claims records through M071 and the 9 surface records, 172 claims, 60 artefact paths in 16 records (24 distinct, 60 resolved, 0 unresolved), and its only moved values are the recorded head and the re-derived-at-head sentence. Mutant proofs, each restored byte-identical to the sha256 above: a one-count mutation in `research/raw/m044-gate-shapes.json` (`wholeTree.declarations.tests` 3629→3628) reddened `scripts/gate-integrity.test.mjs` 1 of 40 (`wholeTree in the recording is not what this head derives: "wholeTree.declarations.tests: 3628 -> 3629"`); a one-count mutation in `research/raw/m059-record-shapes.json` (`absences.handle-record-not-held.scan.extension.filesSearched` 54→53) reddened `scripts/teardown-leak-shapes.test.mjs` 3 of 13 (`the record disagrees with this head at 1 value(s) ... absences.handle-record-not-held.scan.extension.filesSearched: 53 -> 54`); a one-count mutation in `research/raw/m055-record-shapes.json` (`inventory.claims` 172→171) reddened `scripts/tutor-record-shapes.test.mjs` 1 of 19 (`research/raw/m055-record-shapes.json is not what this head derives: inventory.claims: 171 -> 172`); and the m059 digest code mutated `NG0205` → `NG0999` reddened `scripts/teardown-leak.test.mjs` 5 of 18 (`the finding must carry the code the record carries — NG0205 — and it carries no other`). Suites re-run green against these records: `scripts/gate-integrity.test.mjs` 40/40, `scripts/teardown-leak-shapes.test.mjs` 13/13, `scripts/teardown-leak.test.mjs` 18/18, `scripts/tutor-record-shapes.test.mjs` 19/19, `scripts/tutor-answer.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/recordings-manifest.test.mjs` (127/127 together with gate-integrity and teardown-leak). `npm run check` exited 0 and `npx prettier --check` passed on all three records, the three named scripts and this task file. Reported and not fixed here because neither is caused by this task's three records and neither record is declared for T007: `scripts/story-gap-inputs.test.mjs` is red at this head on the stale `research/raw/m076-story-gap-inputs.json` (`measured.storyGap.matches: recorded 269, derived 270`), and `scripts/outlet-verdict-claims.test.mjs` is red at this head (`this census names no proof for SC5`). `extension/panel/index.html` was not rebuilt and no product source, dependency or manifest row was touched.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m044-gate-shapes.json`, `research/raw/m055-record-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
