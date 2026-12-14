---
id: T002
title: Assert every row's four sides, and correct the m055 row
wave: 2
status: done
deps:
- T001
agent: build_T002
base: 2412c3588da11c10509dd02087163de04b50e2eb
worktree: null
task_branch: null
files:
- apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- research/raw/m071-verdict-claims.json
- scripts/answer-record-shape.test.mjs
- scripts/chunk-failure-claims.test.mjs
- scripts/ds-tokens.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/gate-integrity.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/guard-verdict-claims.test.mjs
- scripts/head-record.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/recordings-manifest.test.mjs
- scripts/recordings.json
- scripts/teardown-leak-shapes.test.mjs
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
---

# T002 — Assert every row's four sides, and correct the m055 row

## Context

`scripts/recordings.json` is data that four suites open today, and each of them looks up one row and
compares it with the file that writes it: `scripts/head-record.test.mjs` and
`scripts/answer-record-shape.test.mjs` hold their own records to their own rows,
`scripts/token-baseline.test.mjs` does the same for the token baseline, and the panel spec
`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` does it for the answer blocks. None
of them reads the manifest as a whole, so a row whose suite writes a different record is invisible to
every one of them — which is how the `m055-record-shapes` row survived three milestones naming
`scripts/guard-record-shapes.test.mjs`, a suite that mentions that record zero times while the record's
own `capture.command` reads `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`.

The census reads the same tree from the other side: `scripts/gate-integrity.test.mjs` carries the
`SUITE_DIFF_REASONS` map, every suite added after the head its M044 recording measured owes that map a
row, and each block of rows is appended after the last line the recording pins, because a row inserted
above one of those references moves it and stales the recording by a line.

One record is owed before anything else can be measured. The project verify's first leg opens the bound
milestone's claims list at `research/raw/m071-verdict-claims.json`, and this repository does not carry
it, so `npm test` is red at this head for that reason alone. It is created here because every later task
either adds a file or re-derives a record that counts the files under `research/raw`, and the list can
only be created before those counts are taken.

T001 measured the eight rows on both sides and stated the predicate; this task is the first half of the
proof — the rows that exist, read forward.

## Approach

Add one suite, `scripts/recordings-manifest.test.mjs`, that opens `scripts/recordings.json` and, per
row, asserts the four sides the Interface contract states. The fourth side reads the record's own
`capture.command`, so a wrong row is decided by two independent statements rather than by the manifest
agreeing with itself.

A failure names three things and no fewer: the row, the suite the record's own command runs, and — when
the named suite never mentions the record — that count, quoted as zero. A row that names a suite which
does not exist, or one that exists but does not read the row's arm, is reported with the same three
sides and the side that failed.

The `m068-head-record` row is asserted present and passing, and the suite refuses an empty manifest and
a manifest with that row dropped, so a stub cannot pass vacuously. The suite carries a mutant taken from
the corrected row itself: it points `m055-record-shapes` at `scripts/guard-record-shapes.test.mjs`,
asserts the refusal names the row, the record and the zero mentions, and restores the row.

Then the three writes this task owes: the `m055-record-shapes` row corrected to
`scripts/tutor-record-shapes.test.mjs` with its arm unchanged; `scripts/gate-integrity.test.mjs` given
this suite's `SUITE_DIFF_REASONS` row, appended after the last line the M044 recording pins; and
`research/raw/m071-verdict-claims.json` captured by the armed census the bound milestone owns, which is
`M044_CAPTURE=1 node --experimental-strip-types --test "scripts/navigation-blocking.test.mjs"` while no
claims list names another owner. No other row of the manifest moves, so the suite runs against eight rows
at this head and against every row a later task adds.

## Intent coverage

- SC1
- SC2

## Acceptance criteria

1. A default-run suite reads `scripts/recordings.json` as data and, per row, asserts that the named
   suite exists, that the suite's source names the record and that it reads the row's arm; a row failing
   any side reddens naming the row, the suite the record's own command runs, and the count of mentions
   when that count is zero.
2. The record's side is asserted too: the row's arm and suite are compared with the `capture.command`
   the record itself carries, so a row that agrees with nothing but itself cannot pass.
3. The `m055-record-shapes` row names `scripts/tutor-record-shapes.test.mjs` and reads
   `M055_CAPTURE=1`, and no other row of the manifest changes, so the suite is green at this head with
   the manifest's own data as its only input.
4. The `m068-head-record` row is asserted present, names `scripts/head-record.test.mjs` and reads
   `M068_CAPTURE=1`, and the suite refuses both an empty manifest and a manifest with that row dropped,
   so a stub cannot pass vacuously.
5. A mutant built from the corrected row reddens with the row, the record and the zero mentions, and the
   suite restores the row, so the assertion is shown alive rather than merely green.
6. `scripts/gate-integrity.test.mjs` carries this suite's `SUITE_DIFF_REASONS` row, appended after the
   last line the M044 recording pins, so the census names no unexplained suite when T004 derives it.
7. `research/raw/m071-verdict-claims.json` exists at this head, captured by the armed census the bound
   milestone owns, because the project verify's first leg opens that path and this is the last task that
   can create it before a record counts the files under `research/raw`.

## Files

Every path this task may touch, and nothing else:

- `scripts/recordings-manifest.test.mjs`
- `scripts/recordings.json`
- `scripts/gate-integrity.test.mjs`
- `research/raw/m071-verdict-claims.json`
- `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`
- `scripts/answer-record-shape.test.mjs`
- `scripts/chunk-failure-claims.test.mjs`
- `scripts/ds-tokens.test.mjs`
- `scripts/gate-integrity-default-tasks.test.mjs`
- `scripts/guard-record-shapes.test.mjs`
- `scripts/guard-verdict-claims.test.mjs`
- `scripts/head-record.test.mjs`
- `scripts/m067-verdict-claims.test.mjs`
- `scripts/m068-verdict-claims.test.mjs`
- `scripts/m069-verdict-claims.test.mjs`
- `scripts/navigation-blocking.test.mjs`
- `scripts/outlet-record-shapes.test.mjs`
- `scripts/outlet-verdict-claims.test.mjs`
- `scripts/teardown-leak-shapes.test.mjs`
- `scripts/token-baseline.test.mjs`
- `scripts/tutor-answer.test.mjs`
- `scripts/tutor-record-shapes.test.mjs`
- `scripts/tutor-signals-shapes.test.mjs`

The first four are the files this task writes: the suite, the manifest row, the census row and the
claims list. The rest are declared because the plan gate refuses a task that changes a file a suite names
as a literal: `scripts/recordings.json` is named by four suites, `scripts/gate-integrity.test.mjs` by
five, and each of those by the next, so the set above is the closure and not a wish list. None of them is
edited here.

## Interface contract

Read as data, never re-typed:

- `scripts/recordings.json` is a JSON array whose objects carry exactly `recording`, `suite` and `arm`.
- `recording` is a repository-relative path under `research/raw`.
- `suite` is the repository-relative path of the file whose armed run writes that record.
- `arm` is the literal `M0NN_CAPTURE=1` the suite reads, spelled as the record's own command spells it.

One predicate, read in both directions:

1. the suite path exists in this repository;
2. the suite's own source contains the record's file name;
3. the suite's own source contains the arm's environment name;
4. the record's own capture command states that arm and names that suite.

A row is true when all four hold. The forward reading takes the row and requires sides 1 to 4; the
reverse reading derives `suite` and `arm` from side 4 and requires the row to state them.

## Verify

```bash
node --test scripts/recordings-manifest.test.mjs
```

## Log

- pending
- Landed paths: `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `research/raw/m071-verdict-claims.json`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
