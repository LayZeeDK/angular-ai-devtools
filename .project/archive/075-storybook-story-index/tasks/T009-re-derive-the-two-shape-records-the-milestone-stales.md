---
id: T009
title: Re-derive the two shape records this milestone's suites and files stale
wave: 7
status: done
deps: [T008]
agent: build_T009
base: 37ddbc9d0fd55002b845d537b8a460df08ea95be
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T009 — Re-derive the two shape records this milestone's suites and files stale

## Context

Two records this repository keeps pin counts this milestone moved, and neither is hand-edited.

`research/raw/m044-gate-shapes.json` is written by `scripts/gate-integrity.test.mjs` under
`M044_CAPTURE=1`: it derives the suite diff and enumerates every suite on disk — 168
`scripts/*.test.mjs` at this head, plus the four this milestone adds: the story index join suite,
the story reader suite, the mutants suite and the verdict-claims census suite — and it cites lines of
the gate stages it measures. Its armed capture refuses a run whose task Logs carry no claim yet, so
this task's Log is written before it runs.

`research/raw/m059-record-shapes.json` is written by `scripts/teardown-leak-shapes.test.mjs` under
`M059_CAPTURE=1`: it counts the suites and the records under `research/raw/` — 182 records at this
head, plus this milestone's two, the probe record and the verdict-claims record — and it cites lines
of the M044 record, so it is re-derived after that record and not before.

Both records are tracked-head: each pins the head it was captured at, so re-deriving them at this
head is what makes them current, and a second armed run of each must move no byte. T008 landed the
manifest row and `scripts/recordings.json`; T010 re-derives the stability record, which reads both of
these, and runs the project verify last.

## Approach

- Write this task's Log entry first, with the claims it will make: the two records re-derived at this
  head, each byte-stable on a second armed run, and no record hand-edited.
- `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs` re-derives
  `research/raw/m044-gate-shapes.json` at this head; run it a second time armed and confirm no byte
  moved, then run the suite unarmed and confirm it is green with its `SUITE_DIFF_REASONS` rows for
  this milestone's four new suites in place.
- `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`
  re-derives `research/raw/m059-record-shapes.json` at this head, after the M044 record, for the same
  reason; a second armed run moves no byte and the unarmed run is green with its citations of the M044
  record resolving.
- Re-run the suites that read either record — the panel demo spec and the teardown-leak suite among
  them — so a moved count reddens here rather than in the project verify.
- Touch no product source, no dependency, no manifest row and no other record;
  `extension/panel/index.html` is not rebuilt by this task's Verify and is not declared.

- Every suite the pinned-file closure names on a file this task changes is declared here and
  re-run where its assertion moves, so a landing cannot red a suite it did not declare; no earlier
  assertion is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m044-gate-shapes.json` is re-derived at this head by
   `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs`; a second armed run moves no byte and
   the unarmed run is green; its suite enumeration includes this milestone's four new suites and its
   `capture.head` is this landing's head.
2. `research/raw/m059-record-shapes.json` is re-derived at this head, after the M044 record, by
   `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs`; a
   second armed run moves no byte and the unarmed run is green; its counts include the new suites and
   the new records, and its citations of the M044 record resolve at this head.
3. Neither record is hand-edited and no suite, count, pin or tolerance is weakened to reach the green;
   `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for each of this milestone's
   four new suites.
4. The Verify runs the two armed captures in dependency order, the suites that read either record,
   `npm run check` and `npx prettier --check` on every touched file; the Log records each record's
   bytes and sha256 before and after and the head each was captured at.

## Verify

```bash
M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && node --test scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs
```

## Log

- pending — sliced by the planner at M075's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head recorded, and the suite enumeration the M044 record now carries.
- 2026-12-15 — T009 re-derived both shape records at head `1de57671c34433494fbb130715a4ebf8861c6f95` through their own armed writers, each byte-stable on a second armed run, and neither record is hand-edited.
  - `research/raw/m044-gate-shapes.json`: before 279912 bytes, sha256 `27bdec3e66a56e67f9fde20a2b5c627d4b94ca790af7811e40d2a1e708fc18ff`; after 295392 bytes, sha256 `b23eb9e603f45bcd2bde03ee82cb1d8746c86d9ae184fa5c7093622e9e2e7a03`; a second armed run wrote nothing and kept that sha256 and byte count; the unarmed run passed 40 tests with 0 failures and left the bytes unchanged. Captured at head `1de57671c34433494fbb130715a4ebf8861c6f95`. Its suite enumeration now stands at 232 suites examined with 238 references across 435 listed files (counts: archived-by-the-move 24, deliberate-archive-read 29, undecided 185), and its whole-tree section carries 262 suites (scripts 172, extension 11, apps 49, src 2, skills 28) with 3422 test declarations; the four new suites appear among its references: storybook-index, storybook-reader, storybook-mutants and m075-verdict-claims. Its suiteDiff now reads 114 differing suites (21 edited, 93 added, 0 dropped, 193 re-cut assertion lines, 11518 added assertion lines).
  - `research/raw/m059-record-shapes.json`: before 59302 bytes, sha256 `242eeb2c7b479e72d4a522e30ff00b12858b4aa2161aff6275e4ce8369d0a034`; after 59302 bytes, sha256 `91a0f9a33141893d79a22b99b8f7c89e09b2ac572c3a8b564c5e597326cc4750`; a second armed run wrote nothing and kept that sha256 and byte count; the unarmed run passed 13 tests with 0 failures and left the bytes unchanged. Captured at head `1de57671c34433494fbb130715a4ebf8861c6f95`. Its counts now read 52 extension modules, 188 suites and 182 `research/raw/` records, and its citation of the M044 record resolves at line 3952.
  - `research/raw/m055-record-shapes.json`: the land gate named its `capture.head` `d004a1ab4bfe8e40e272dbbae4cf1685a5395d4e` as not this head and refused, so it was re-derived through its own armed writer as the gate directs; before 309690 bytes, sha256 `6a5eedd033b0be4d8bfc42503958fab1e3abe3fcd56610f26c1359550542da0a`; after 309690 bytes, sha256 `2927642a371687e0ecd91ba6367c3604ab343d8e39da4baac5aff1693ad19fbc`; a second armed run wrote nothing and kept that sha256 and byte count; the unarmed run passed 19 tests with 0 failures and left the bytes unchanged. Captured at head `1de57671c34433494fbb130715a4ebf8861c6f95`; only the `head`, `capture.head` and the re-derived-at prose moved.
- 2026-12-15 — after the land gate's ledger commit moved HEAD to `8514e0a72d6c8b095ddb070b02b717fc23ab970b`, the two tracked-head records were re-derived once more at that head through their own armed writers, each byte-stable on a second armed run and green unarmed.
  - `research/raw/m055-record-shapes.json`: before 309690 bytes, sha256 `2927642a371687e0ecd91ba6367c3604ab343d8e39da4baac5aff1693ad19fbc`; after 309690 bytes, sha256 `20ff0a69ce51731b44ce64a858dc43278408d6e98d7a0f2f39a123cf3a633f79`; a second armed run wrote nothing and the unarmed run passed 19 tests with 0 failures. Captured at head `8514e0a72d6c8b095ddb070b02b717fc23ab970b`.
  - `research/raw/m059-record-shapes.json`: before 59302 bytes, sha256 `91a0f9a33141893d79a22b99b8f7c89e09b2ac572c3a8b564c5e597326cc4750`; after 59302 bytes, sha256 `c64651d8665a96df2393d5d5b11f9ed58592b3e7c20755cf6fb9ad9fee7a2f0b`; a second armed run wrote nothing and the unarmed run passed 13 tests with 0 failures. Captured at head `8514e0a72d6c8b095ddb070b02b717fc23ab970b`.
- Landed paths: `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m044-gate-shapes.json`, `research/raw/m055-record-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
