---
id: T003
title: Assert the reverse over the records on disk, and give m057 its armed writer
wave: 3
status: done
deps:
- T002
agent: build_T003
base: 44bb8a9df665b4940145d539d5c46963ff7e35d3
worktree: null
task_branch: null
files:
- apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- apps/angular-ai-devtools/src/app/panel-demo.spec.ts
- research/raw/m057-record-shapes.json
- research/raw/m059-record-shapes.json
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
- scripts/teardown-leak.test.mjs
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
- scripts/tutor-signals.test.mjs
---

# T003 — Assert the reverse over the records on disk, and give m057 its armed writer

## Context

T002 proved the rows the manifest carries. This task proves the other direction, and the two are not the
same assertion: a manifest that names its own rows truthfully can still be missing every record the
repository writes. T001 measured the gap — 37 records under `research/raw` state a capture arm of their
own milestone, 34 of those name a file that exists, names the record back and reads that arm, and seven
of the 34 already carried a row, so 27 records were owed one — and named the three that fall outside the
join rather than dropping them silently: one record's command names a reader that reads no arm, one names
a suite whose claims path is computed from the bound milestone and therefore names no record of its own,
and one names no file at all. The claims list T002 created is in that family too: the suite that writes
it derives its path from the milestone the state file binds, so no text reading finds the record's name
in its source, and the measurement states that limit instead of papering over it with a row no suite would
honour.

`research/raw/m057-record-shapes.json` is the last record-shapes map with no writer and no arm: it states
no `capture.command`, no suite under `scripts` writes it, and four suites read it as their source —
`scripts/tutor-signals-shapes.test.mjs`, `scripts/tutor-signals.test.mjs`,
`scripts/tutor-record-shapes.test.mjs` and `scripts/tutor-answer.test.mjs`. The suite that already
re-derives its numbers four ways is `scripts/tutor-signals-shapes.test.mjs`, which is where the writer
belongs.

`research/raw/m059-record-shapes.json` counts the tree rather than a behaviour: it states `filesSearched`
per glob, so it moves the moment a suite or a record is added, and it can only be re-derived after the
last file this milestone lands. T002 landed the suite and the claims list, this task lands nothing new,
and T004 re-derives only records, so this is the last head at which those counts are final.

## Approach

Extend `scripts/recordings-manifest.test.mjs` with the reverse reading of the same predicate: walk
`research/raw`, take each record's own `capture.command`, derive the arm and the file that command names,
and require a row stating exactly that file and that arm. The universe is the directory listing, never the
manifest's rows — a manifest that lost every row still yields the full derived set, and a record added to
disk with no row reddens without any suite being told its name.

Write the manifest from that derivation rather than by hand: the rows the suite reports as missing are the
rows the manifest gains, in the order the derivation returns them, so the manifest can only grow to
records whose own content states an arm that a file in this repository both names back and reads. No
existing row is reworded, and no record that carries no arm is added.

Add the armed writer to `scripts/tutor-signals-shapes.test.mjs`: the suite already re-derives the record's
citations, field map, both negatives and its vocabulary, so the writer takes that same derivation,
compares it with the committed record and writes only when a value moved, after refusing a candidate its
own default pins reject. The arm is `M057_CAPTURE`, the record carries its own `capture.command` and
`armedBy`, the default run stays a read that hashes the record before and after, and a mutant that makes
the derivation non-deterministic — a field taken from the clock — is refused with the field named and
nothing written.

Then re-derive two records, in this order and at this head:
`research/raw/m057-record-shapes.json` by
`M057_CAPTURE=1 node --test scripts/tutor-signals-shapes.test.mjs`, which also makes the row this task
adds for it true; and `research/raw/m059-record-shapes.json` by
`M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs`, last because it counts the files
this milestone added.

Two census readings move with it and are read here rather than left behind: the
`scripts/tutor-signals-shapes.test.mjs` row in `scripts/gate-integrity.test.mjs` already exists and its
reading now states the armed writer the suite gained, because the map is a reading of each suite's own
diff and not a name admitted once; and no row is added for a suite, because this task adds none.

## Intent coverage

- SC1
- SC3

## Acceptance criteria

1. The reverse assertion walks the records on disk and never the manifest's rows: per record it derives
   from that record's own `capture.command` the arm and the file the command names, and requires a row
   stating exactly that file and that arm, on the four sides of the shared predicate.
2. Every record the derivation returns has a row in `scripts/recordings.json`, and the rows are the
   derivation's own output rather than typed, so the manifest grows only to records whose own content
   states an arm a file in this repository names back and reads.
3. A record whose command states an arm no file reads, or names a file that does not name it back, is
   returned by no row and is named with its reason in T001's measurement, so the limit is stated rather
   than silent and the assertion cannot pass vacuously over a list of its own making.
4. `research/raw/m057-record-shapes.json` gains an armed writer in `scripts/tutor-signals-shapes.test.mjs`:
   `M057_CAPTURE=1 node --test scripts/tutor-signals-shapes.test.mjs` writes the record, a second armed
   run moves no byte, the unarmed run writes nothing, and the record carries its own capture command and
   the arm that wrote it.
5. A mutant that makes the derivation non-deterministic is refused with the field that moved named, and
   nothing is written.
6. `research/raw/m059-record-shapes.json` is re-derived after the last file this milestone added — the
   suite T002 added and the claims list T002 created — so its `filesSearched` counts include both, and
   its default run is green at this head.
7. The `scripts/tutor-signals-shapes.test.mjs` row of `SUITE_DIFF_REASONS` states the armed writer that
   suite gained, so the census's reading of its diff is the diff it now has, and no row is added for a
   suite, because this task adds none.

## Files

Every path this task may touch, and nothing else:

- `scripts/recordings-manifest.test.mjs`
- `scripts/tutor-signals-shapes.test.mjs`
- `scripts/recordings.json`
- `research/raw/m057-record-shapes.json`
- `research/raw/m059-record-shapes.json`
- `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`
- `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
- `scripts/answer-record-shape.test.mjs`
- `scripts/chunk-failure-claims.test.mjs`
- `scripts/ds-tokens.test.mjs`
- `scripts/gate-integrity-default-tasks.test.mjs`
- `scripts/gate-integrity.test.mjs`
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
- `scripts/teardown-leak.test.mjs`
- `scripts/token-baseline.test.mjs`
- `scripts/tutor-answer.test.mjs`
- `scripts/tutor-record-shapes.test.mjs`
- `scripts/tutor-signals.test.mjs`

The first five are the files this task writes: the suite it extends, the writer's suite, the manifest rows
and the two re-derived records. The rest are declared because the plan gate refuses a task that changes a
file a suite names as a literal: `scripts/recordings.json`, `scripts/recordings-manifest.test.mjs`,
`scripts/tutor-signals-shapes.test.mjs` and the two records are each named by suites, and each of those by
the next, so the set above is the closure and not a wish list. None of them is edited here except
`scripts/gate-integrity.test.mjs`, whose existing row for `scripts/tutor-signals-shapes.test.mjs` is
re-read to state the writer that suite gained; no row is added there, because no suite is added here.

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
node --test scripts/recordings-manifest.test.mjs scripts/tutor-signals-shapes.test.mjs scripts/teardown-leak-shapes.test.mjs
```

## Log

- pending
- Landed paths: `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `research/raw/m057-record-shapes.json`, `research/raw/m059-record-shapes.json`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/recordings.json`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/tutor-signals.test.mjs` — each is read from this tree, ready.
