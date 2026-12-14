---
id: T009
title: Re-derive the two record-shape records the census rewrite moves
wave: 5
status: done
deps: [T008]
agent: build_T009
base: 8b78a02f8884e6278600d89aebf4d9c80b6e445b
worktree: null
task_branch: null
files:
  - research/raw/m055-record-shapes.json
  - research/raw/m059-record-shapes.json
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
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
  - scripts/m072-verdict-claims.test.mjs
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

# T009 — Re-derive the two record-shape records the census rewrite moves

## Context

Both records this task owns are armed captures with their own writers, and both are stale at this
head for two separate reasons.

`research/raw/m055-record-shapes.json` is written by
`M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`. It records one row per record this
milestone set measures — the key lists, the line each of the seven fields is carried on, the artefact
paths and what they resolve to, the milestone spelling, the negative measurement and the trap — so a
milestone that adds records, and a record that gains rows, moves what it derives.

`research/raw/m059-record-shapes.json` is written by
`M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs`. It derives the counts of extension
modules, suites and `research/raw/` records its own scans read, and it cites line numbers inside
`research/raw/m044-gate-shapes.json` — the census T008 re-derived in the landing before this one, so a
citation that resolved before that landing may sit on a different line now. Its suite re-resolves every
`path:line` it makes by searching the file for the needle and asserting exactly one match, which is why
a stale line is a red test and not a footnote.

Neither record is typed into by hand: each states its own `capture.command` and `capture.check`, and
the read-back is the default run of the same suite. The order this task follows is the one the
repository's refresh verb states — the `.project/` Log write invalidates both records, and the census
must be current before either is re-derived — so it runs after the Log line this landing writes and
after T008's census.

One suite's own pin has to move before either writer can run, and moving it is the same kind of
reading the record is: `scripts/tutor-record-shapes.test.mjs:2450` pins how many records the M055 map
measures, and T004's landing added `research/raw/m072-verdict-claims.json` to that set, so the count
it asserts is one behind the tree and its message says exactly that — "a new one is a record this map
does not carry, so re-measure rather than leave it out". The same landing moved what
`scripts/tutor-answer.test.mjs` and `scripts/tutor-signals-shapes.test.mjs` resolve, so each pin is
restated at the number this head derives, with the mechanism that moved it named beside it, and no
assertion is removed: the counts are measurements, and a measurement that is retuned without its
reason is the drift this project's pins exist to catch.

## Approach

1. Restate the record-count and reader pins in `scripts/tutor-record-shapes.test.mjs`,
   `scripts/tutor-answer.test.mjs` and `scripts/tutor-signals-shapes.test.mjs` at the values this head
   derives, naming in each comment the landing that moved it, so the suites can run at all. No
   assertion line is removed and no threshold is loosened: each is a count of records or claims the
   tree carries.
2. Re-derive `research/raw/m055-record-shapes.json` with its own armed command
   (`M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`), then run
   `node --test scripts/tutor-record-shapes.test.mjs` unarmed: it holds the committed bytes to what
   this head derives, naming the field and the value that moved. A second armed run must move no byte.
3. Re-derive `research/raw/m059-record-shapes.json` with its own armed command
   (`M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs`), then run
   `node --test scripts/teardown-leak-shapes.test.mjs` unarmed: it re-resolves every citation the
   record makes and holds the counts its scans state.
4. Run the other readers of the two records so the records are read by the suites that open them and
   not only by the suites that wrote them: `node --test scripts/tutor-answer.test.mjs`,
   `node --test scripts/navigation-blocking.test.mjs`, `node --test scripts/teardown-leak.test.mjs` and
   `node --test scripts/recordings-manifest.test.mjs`.
5. Deliberately not done here: no count, citation or sentence is typed into either *record* — a value
   that arrives by hand is a value no writer owns — the census and the stability record are not
   re-derived again, and nothing under `apps/` or `extension/` moves.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m055-record-shapes.json` is re-derived at this head by its own armed command and its
   default run is green; the mutant is a record that moves one counted field without re-capturing, and
   the default run then names the record and the field that moved.
2. `research/raw/m059-record-shapes.json` is re-derived at this head by its own armed command and its
   default run is green, with every `path:line` citation it makes resolving to exactly one line of the
   file it names.
3. A second armed run of either record moves no byte, so each record is a fixed point of its own
   writer at this head.
4. `scripts/tutor-answer.test.mjs`, `scripts/navigation-blocking.test.mjs`,
   `scripts/teardown-leak.test.mjs` and `scripts/recordings-manifest.test.mjs` are green without being
   edited, so the two records are read by every suite that opens them.
5. No record is edited by hand and no assertion is loosened: `git diff --stat` over this landing names
   the two records and the three suites whose record counts moved, each suite's change a count
   restated with the landing that moved it named, and every value in the records arrived from a
   capture command.

## Verify

```bash
node --experimental-strip-types --test scripts/tutor-record-shapes.test.mjs scripts/teardown-leak-shapes.test.mjs scripts/tutor-answer.test.mjs scripts/navigation-blocking.test.mjs scripts/teardown-leak.test.mjs scripts/recordings-manifest.test.mjs
```

## Log

- pending — added in the M072 build repair, wave 5, to land after T008 and before T005
- Landed paths: `research/raw/m055-record-shapes.json`, `research/raw/m059-record-shapes.json`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
- 2026-12-14: task reset to pending — land refused the first attempt: the task body is not append-only because the brief was repaired after activation - the suite pin moves this task owns were added to the contract, so the body is re-based by a new activation rather than reverted
