---
id: T001
title: Measure which suite writes each record, and which records carry an armed capture with no row
wave: 1
status: done
deps: []
agent: build_T001
base: acbbe4c91ceb262115828baf81943a9d11a1be84
worktree: null
task_branch: null
files:
- research/m071-manifest-measurement.md
---

# T001 — Measure which suite writes each record, and which records carry an armed capture with no row

## Context

`scripts/recordings.json` is eight rows of three fields, and the intent's correction C1 measured one of
them: the `research/raw/m055-record-shapes.json` row names `scripts/guard-record-shapes.test.mjs`,
which mentions that record zero times, while `scripts/tutor-record-shapes.test.mjs` mentions it four
times and the record's own `capture.command` reads `M055_CAPTURE=1 node --test
scripts/tutor-record-shapes.test.mjs`. That is one row proved wrong and seven left unproven, and the
intent's first open question asks for the seven rather than assuming they hold.

The intent's second open question is the other direction: which records under `research/raw` carry an
armed capture command and have no row at all. The third is how a suite's capture arm identifies its
record — a literal path, a constant, or a name computed from the milestone — because the answer decides
whether "the suite names the record" is a text search a suite can run at all. The fourth is what
`research/raw/m057-record-shapes.json` derives from and whether that derivation is already
deterministic, since M071 gives it a writer.

Nothing here is a build: no manifest row is corrected, nothing under `research/raw` is written, and no
suite is added. This task writes one record of what the other three stand on.

## Approach

Read, never write. For each of the eight rows, in this order, over the tree at this head:

1. Whether the named suite exists, how many times its source mentions the record's file name, and
   whether its source contains the environment name of the row's arm — read from the suite, not from
   the manifest's claim about it.
2. Which files do mention the record, and which of those read each arm of that record's own milestone,
   so the suite the record's arm actually runs is named rather than guessed.
3. What the record's own `capture.command` states, verbatim: the arm it carries and the file or project
   target it names. A row is decided on the side of the record as well as the side of the suite.

Then the reverse reading over every record under `research/raw`:

4. Which records state a capture arm whose milestone prefix is their own, what file each such command
   names, whether that file exists, whether it mentions the record back, and whether it reads that arm.
   A record that states an arm the file it names does not read, or whose command names a file that does
   not mention it back, is not capture-backed by that command; it is named with the reason, because an
   omission nobody reads is the failure this milestone cannot detect about itself.
5. Which capture-backed records have no row, and which files write records that no row names.

Finally, what the later tasks must re-derive: which suites and records this milestone will add, and
which records under `research/raw` count files and therefore move when those land.

The record is written at `research/m071-manifest-measurement.md` with four sections: a
`## Predicate` section stating the write rule as four checkable sides; a `## Rows` section with one row
per manifest row; a `## Reverse` section with one row per record whose own content states an arm of its
own milestone, each with the file its command names and whether that file names it back and reads the
arm; and a `## Moves` section naming the records the later tasks owe. Every command the record shows is
read-only, and the record states the head it was taken at.

## Intent coverage

- SC1

## Acceptance criteria

1. The record names all eight rows of `recordings.json` and, per row, whether the named suite
   exists, how many times it mentions the record, and whether it reads the row's arm — so the seven rows
   the definition did not prove are decided by reading.
2. The record states the write predicate as four checkable sides — the row, the suite path's existence,
   the record named in the suite's source, and the arm the suite reads, joined to the record's own
   command naming that suite and that arm — because that predicate is what the later suites assert.
3. The record enumerates every record under `research/raw` whose own content states a capture arm of its
   own milestone, and per record names the file its command names, whether that file exists, whether it
   names the record back and whether it reads that arm; a record that fails the join is named with the
   reason it fails rather than left out.
4. The record names every capture-backed record that has no row and the count of them, derived from the
   filesystem at the head it states rather than restated from this plan.
5. Every command the record shows is read-only, and the run leaves `recordings.json` byte-identical as
   `git diff` reports; this task declares no path under `scripts`, because it writes none.

## Files

Every path this task may touch, and nothing else:

- `research/m071-manifest-measurement.md`

## Interface contract

None

## Verify

```bash
node -e "const fs=require('node:fs');const t=fs.readFileSync(process.argv[1],'utf8');for(const h of ['## Predicate','## Rows','## Reverse','## Moves'])if(!t.includes(h))throw new Error('the measurement omits '+h);console.log(t.length+' bytes read')" research/m071-manifest-measurement.md && git diff --quiet -- scripts/recordings.json
```

## Log

- pending
- Landed paths: `research/m071-manifest-measurement.md` — each is read from this tree, ready.
