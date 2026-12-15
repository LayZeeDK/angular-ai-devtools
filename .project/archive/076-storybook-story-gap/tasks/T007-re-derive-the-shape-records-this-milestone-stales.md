---
id: T007
title: Re-derive the shape records this milestone's suites and records stale
wave: 7
status: done
deps: [T006]
agent: build_T007
base: 262c83dccbca4509fe7979fac8d35dfd8c98178c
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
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
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk, plus the four this
milestone adds — the fixture-pair suite, the join suite, the mutants suite and the verdict-claims
census suite — and it cites lines
of the gate stages it measures. Its armed capture refuses a run whose task Logs carry no claim yet, so
this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites, the extension modules and the records under `research/raw/` —
plus this milestone's one new extension module, its four new suites and its two new records — and it
cites lines of the M044 record, so it is re-derived after that record and not before.

`research/raw/m055-record-shapes.json` is written by `scripts/tutor-record-shapes.test.mjs` under
`M055_CAPTURE=1`: it maps every measured record on disk and re-derives every citation and artefact
path it resolves, so the two new records and the one new suite move its map and its counts; it pins
the head it was captured at in its own `capture.head`, so it is re-derived at this head after the
other two.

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
  this milestone's four new suites in place.
- `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`
  re-derives `research/raw/m059-record-shapes.json` at this head, after the M044 record, for the same
  reason; a second armed run moves no byte and the unarmed run is green with its citations of the M044
  record resolving.
- `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` re-derives
  `research/raw/m055-record-shapes.json` at this head, after both shape records, for the same reason; a
  second armed run moves no byte and the unarmed run is green with its map carrying the two new records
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
   the unarmed run is green; its suite enumeration includes this milestone's four new suites and its
   `capture.head` is this landing's head; `scripts/gate-integrity.test.mjs` carries a
   `SUITE_DIFF_REASONS` row for each of the four.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the one new
   extension module, the four new suites and the two new records, and its citations of the M044 record
   resolve at this head.
3. `research/raw/m055-record-shapes.json` is re-derived at this head, after both shape records, by
   `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`; a second armed run moves no byte
   and the unarmed run is green; its map carries the two new records and every citation and artefact
   path resolves.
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

- pending — sliced by the planner at M076's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, the suite enumeration and counts the records now carry, and that no record was hand-edited.
- 2026-12-15: M076 T007 claims the three shape records this milestone stales and re-derives them at head a800d58f, written before the armed captures so the M044 capture is not taken before the Log it reads exists. The order is the dependency order the records carry: `research/raw/m044-gate-shapes.json` by `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` at this head, then `research/raw/m059-record-shapes.json` by `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` after it because it cites the M044 record's lines, then `research/raw/m055-record-shapes.json` by `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` after both because it maps every measured record on disk and pins the head it was captured at in its own `capture.head`. Each record is re-derived by its own armed writer and no other hand touches it — no record is hand-edited — each armed writer writes only when a value moved and a second armed run moves no byte, and each unarmed run is green and writes nothing. Before-state at head a800d58f: `research/raw/m044-gate-shapes.json` 295392 bytes sha256 b447a2dd20df894c0eeefb5d298dffb83269b0662deb2656814ebac60ca72692; `research/raw/m059-record-shapes.json` 59302 bytes sha256 72ddaa543325fca84755c5d947f5b1e00300fbbc21c39ce7a6dbe4d2ebc4666e; `research/raw/m055-record-shapes.json` 309690 bytes sha256 a85880c751497d869f06309690beded75481cd96a1700d3bae4928f209ca3eac. No product source, no dependency, no manifest row and no other record is touched, and no suite, count, pin or tolerance is weakened to reach the green.
- 2026-12-15: M076 T007 re-derived all three shape records at head a800d58f, each by its own armed writer and in the order the records depend on, and each was proven byte-stable on a second armed run with its unarmed run green and read-only. `research/raw/m044-gate-shapes.json` by `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` at a800d58f: 295392 bytes sha256 b447a2dd20df894c0eeefb5d298dffb83269b0662deb2656814ebac60ca72692 before, 306250 bytes sha256 9a3bf02cfd7390c318680ee8f7a49b5df1d603bee2c12b8524d06ddd652fc2c4 after; the writer reported `moved: archiveReferences.filesExamined: 435 -> 441` and the record now carries archiveReferences.suitesExamined 236 (was 232) over 441 files listed (was 435) with archiveReferences.examined 238 unchanged and its counts `{"archived-by-the-move":24,"deliberate-archive-read":29,"undecided":185}` unchanged, fixRecord.examined 63 / tasksExamined 7 / claimsExamined 6 unchanged, suiteDiff.examined 266 (was 262) over 616 files listed (was 610) with counts `{"differing":118,"edited":21,"added":97,"removedAssertionLines":198,"recutAssertionLines":198,"droppedAssertionLines":0,"addedAssertionLines":12229}` (was 114/21/93/193/193/0/11518), wholeTree.examined 266 (was 262) with wholeTree.suites `{"scripts":176,"extension":11,"apps":49,"src":2,"skills":28,"total":266}` (was 172/11/49/2/28/262), and capture.at 2026-12-15T20:13:41.659Z — the record carries no head field, so its own capture.at is the instant it was taken at a800d58f. A second armed run reported `armed run: nothing moved, nothing written` and left the file byte-identical at 306250 bytes sha256 9a3bf02c; the unarmed run is 40 tests, 40 pass, 0 fail and moved no byte, and its `SUITE_DIFF_REASONS` rows for this milestone's four new suites (`scripts/story-gap-inputs.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/m076-verdict-claims.test.mjs`) are in place and unreworded. `research/raw/m059-record-shapes.json` by `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` at a800d58f, run after the M044 record so its citation resolves: 59302 bytes sha256 72ddaa543325fca84755c5d947f5b1e00300fbbc21c39ce7a6dbe4d2ebc4666e before, 59302 bytes sha256 7d9c6e47e155c05767954700a12ea33df699b17d7c6463dafe525788c3123b93 after; head and capture.head b8595a808e02d22118492cdf776738d5ebbead3c -> a800d58fd625d99e061d85b5815124963a0afef4, extension filesSearched 52 -> 53 (the one new extension module), scripts filesSearched 188 -> 192 (the four new suites), research/raw recordsSearched 182 -> 184 (the two new records), and its citation of `research/raw/m044-gate-shapes.json` line 3952 -> 4010, which resolves at this head, with the quoted line unchanged. A second armed run reported `armed run: nothing moved, nothing written (sha256 7d9c6e47e155c05767954700a12ea33df699b17d7c6463dafe525788c3123b93)` and the file is byte-identical; the unarmed run is 13 tests, 13 pass, 0 fail and moved no byte. `research/raw/m055-record-shapes.json` by `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs` at a800d58f, run last because it maps every measured record on disk and pins its own capture.head: 309690 bytes sha256 a85880c751497d869f06309690beded75481cd96a1700d3bae4928f209ca3eac before, 309690 bytes sha256 2a383e33776a510e692f6b0382f1bfacd030603e2df530a96a3e0058ac1acfac after; the writer reported `the map moved: head: "b8595a808e02d22118492cdf776738d5ebbead3c" -> "a800d58fd625d99e061d85b5815124963a0afef4"` and the record's head, capture.head and its own `re-derived at <head>` line moved with it, its map holding 38 verdict-claims and 9 surface records of the 70 present (13 named outside the six maps and 10 held by their own census are subtracted by the record's own rule, which is why the two new records this milestone lands are outside the map rather than inside it), with milestone 38/38+9/9, criterion 38/38+0/9, criterionText 38/38+0/9, artefactPath 16/38+0/9, recordings 13/38+0/9, suitePath 15/38+0/9 and captureRecords 16/38+0/9 and every citation and artefact path resolving. A second armed run reported `armed run: nothing moved, nothing written` and the file is byte-identical at 309690 bytes sha256 2a383e33; the unarmed run is 19 tests, 19 pass, 0 fail and moved no byte. No record was hand-edited: each of the three was written only by its own armed writer, in the order above, and each writer leaves the file unwritten when nothing moved. Every suite that reads these records was proven non-empty and proven to redden on a mutant of the record it reads, each restored byte-identically (sha256 equal before and after): `scripts/gate-integrity.test.mjs` 40 tests, mutant archiveReferences.suitesExamined 235 reddens `archiveReferences.suitesExamined: 235 -> 236`; `scripts/teardown-leak-shapes.test.mjs` 13 tests, mutant extension filesSearched 52 reddens 3 of its 13 tests naming the record's absences; `scripts/tutor-record-shapes.test.mjs` 19 tests, mutant head b8595a80 reddens naming `capture.head: "a800d58fd625d99e061d85b5815124963a0afef4" -> "b8595a808e02d22118492cdf776738d5ebbead3c"`; `scripts/teardown-leak.test.mjs` 18 tests, mutant absences handle-record-not-held occurrences 1 reddens `1 !== 0` naming the absence every answer states. No suite, count, pin or tolerance was weakened to reach the green, and no product source, dependency, manifest row or other record was touched.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m044-gate-shapes.json`, `research/raw/m055-record-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
