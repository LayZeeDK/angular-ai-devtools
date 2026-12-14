---
id: T006
title: Write the citation and edge rows the claims readers derive, from the bound census
wave: 6
status: done
deps: []
agent: build_T006
base: 050e80ab50dfbfb76dbde6da2e65f2a49e5b7491
worktree: null
task_branch: null
files:
- scripts/navigation-blocking.test.mjs
- scripts/tutor-signals-shapes.test.mjs
- research/raw/m071-verdict-claims.json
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
- scripts/outlet-record-shapes.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/recordings-manifest.test.mjs
- scripts/teardown-leak-shapes.test.mjs
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
---

# T006 — Write the citation and edge rows the claims readers derive, from the bound census

## Context

The bound claim list is written by the census M044 introduced, `scripts/navigation-blocking.test.mjs`. It
derives `research/raw/m071-verdict-claims.json` from the intent this checkout binds and the suites this
milestone's plan assigns each criterion, and its rows carry `criterion`, `criterionText`,
`criterionCharacters`, `ruling`, `reason`, `artefactPath`, `suites`, `artefact`, `reading` and `proves` —
and no `suite`, `test`, `citations` or `edges`.

Two readers that stand down from deriving a record another census owns still read those four fields, and
at this head they are red on this milestone's own record. This is the structural failure the build
blocked on, measured before any of this milestone's edits:

- `scripts/m067-verdict-claims.test.mjs` calls `assertClaimsCarryEdges` and `assertCitationsResolve` on
  the bound record from its own tests at `:1693`, `:1702`, `:1758`, `:1865` and `:1896`. Measured: six
  tests red — `Cannot read properties of undefined (reading 'map')` at `:1129` for a row without `edges`,
  and `SC1 names no suite, so no test proves it` at `:1159` for a row without `suite`.
- `scripts/guard-verdict-claims.test.mjs:1239` reads its own `citationsOf`, which returns `[]` for a row
  without `citations`, and reddens one test with `SC1 is held by the plan at
  scripts/recordings-manifest.test.mjs and research/raw/m071-verdict-claims.json cites []`.

The same suite holds the commands to two spellings at `:1292-1304`: a record it does not own must state a
`capture.command` matching an `M0NN_CAPTURE=1` arm followed by `node --test` and the census path, and a
`capture.check` equal to that same command. The census records
`set "M044_CAPTURE=1"&& node --experimental-strip-types --test "scripts/navigation-blocking.test.mjs"` and
`node --experimental-strip-types --test "scripts/navigation-blocking.test.mjs"`, which neither assertion
parses, so that test reddens naming the command the record carries.

The vocabulary pin at `scripts/tutor-signals-shapes.test.mjs:476-479` states which claim censuses landed
after `research/raw/m057-record-shapes.json` was last re-derived, and `:492-514` adds each one's own
intent rows to the counts it expects and holds the record to that intent's table. The `edges` lists this
task writes are four more rows in the intent's own five-column shape, so the list must name this
milestone's census or the pin reddens with the union's counts.

## Approach

One decision about what the census writes, then the consequences in the order they must run:

1. **The schema decision: the census writes the shape its readers derive.** In `derivedClaimsFrom`, each
   row gains four fields, every one of them derived from the documents this head carries rather than
   chosen here:

   - `suite`: the suite the plan assigns the criterion's edges to (the row's first holder, which
     `artefactPath` already names, so the two cannot disagree).
   - `test`: the first title that suite declares, read from the line that declares it — the same reading
     `testTitles` applies and the same one `scripts/m067-verdict-claims.test.mjs` applies to a citation.
   - `citations`: one entry per suite the plan assigns an edge of the criterion to, each with `suite`,
     `test` (that suite's first title) and `holds` (which part of the criterion the suite holds, naming
     the edge ids and the suite's own test and group counts).
   - `edges`: one entry per edge the intent's own five-column table assigns the criterion, in the
     intent's order, carrying `edge`, `category`, `disposition` and `detail` verbatim and the `suite` the
     plan assigns that edge to.

   Nothing is removed and no existing field changes meaning: `artefactPath`, `suites`, `artefact` and
   `reading` keep the values they carry, because the censuses that already read this record (and this
   suite's own pins) read them.

   The shape the readers derive, read as data and never re-typed:

   ```ts
   // one row of research/raw/m071-verdict-claims.json
   suite: string;                      // the suite the plan assigns the criterion's edges to
   test: string;                       // the first title that suite declares at this head
   citations: { suite: string, test: string, holds: string }[];
   edges: { edge: string, category: string, disposition: string, detail: string, suite: string }[];
   ```

   `suite` is `citations[0].suite` and `test` is `citations[0].test`; every `edges[i].edge` is the
   intent's `## Edge coverage` row for that criterion, in the intent's order, and every `edges[i].suite`
   is the suite the plan's `## Intent coverage` resolves that edge through. `capture.command` is
   `M044_CAPTURE=1 node --test <census>`, `capture.check` is `node --test <census>`, and
   `capture.windowsCommand` is the `set "M044_CAPTURE=1"&&` spelling of the same arm.

2. **The commands the record states, in the spelling its readers parse.** `capture.command` becomes
   `M044_CAPTURE=1 node --test scripts/navigation-blocking.test.mjs` and `capture.check` becomes
   `node --test scripts/navigation-blocking.test.mjs`, and the cmd.exe spelling this suite is armed with
   is recorded beside them as `capture.windowsCommand` — the pair
   `research/raw/m059-record-shapes.json` already records for its own capture. This is the shape every
   claims reader derives; it is not a relaxation, because the reader still requires an `M0NN_CAPTURE=1`
   arm and still requires the check to name the owning census.

3. **Re-derive the list with its own armed writer, then read it back.**
   `M044_CAPTURE=1 node --test scripts/navigation-blocking.test.mjs` writes
   `research/raw/m071-verdict-claims.json`; a second armed run must write nothing, and a default run must
   be green. The suite's own pins hold the written bytes to the derivation, so a row this task describes
   wrongly is refused by the writer rather than found later by a reader.

4. **State the vocabulary delta the new `edges` lists move.** Add M071's census to
   `scripts/tutor-signals-shapes.test.mjs`'s `LANDED_SINCE`, so the pin adds this intent's four rows to
   the counts it expects (58 to 62 under each of `edge`, `category`, `detail`, `disposition` and `suite`)
   and holds the record to this intent's own table. The list is the designed extension point; no count is
   edited and no tolerance moves.

5. Run every suite that reads the record this task re-writes, then the Verify below.

## Interface contract

None

## Intent coverage

- SC4

## Acceptance criteria

1. Every row of `research/raw/m071-verdict-claims.json` carries `suite`, `test`, `citations` and `edges`:
   `suite` equals `citations[0].suite`, `citations[i].test` is a title its suite declares at this head,
   and `edges` is the intent's own rows for that criterion in the intent's order with the four cells
   verbatim and a non-empty `suite`. Proven by `scripts/m067-verdict-claims.test.mjs`, which reddens
   naming the criterion and the edge when a cell is not the intent's.
2. `capture.command` and `capture.check` are the spellings `scripts/m067-verdict-claims.test.mjs:1292-1304`
   parses, `capture.windowsCommand` carries the cmd.exe spelling, and no arm is dropped: a record that
   names another suite or another arm still reddens there.
3. `M044_CAPTURE=1 node --test scripts/navigation-blocking.test.mjs` re-derives the list at this head, a
   second armed run writes nothing and moves no byte, and a default run of the same suite is green.
4. `scripts/tutor-signals-shapes.test.mjs`'s `LANDED_SINCE` names this milestone's census, and its
   vocabulary pin states the delta of the four rows this intent declares rather than folding it into a
   capture this task does not write.
5. The Verify below is green, including both readers that were red at this base
   (`scripts/m067-verdict-claims.test.mjs` and `scripts/guard-verdict-claims.test.mjs`).

## Files

Every path this task may touch, and nothing else:

- `scripts/navigation-blocking.test.mjs`
- `scripts/tutor-signals-shapes.test.mjs`
- `research/raw/m071-verdict-claims.json`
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
- `scripts/outlet-record-shapes.test.mjs`
- `scripts/outlet-verdict-claims.test.mjs`
- `scripts/recordings-manifest.test.mjs`
- `scripts/teardown-leak-shapes.test.mjs`
- `scripts/token-baseline.test.mjs`
- `scripts/tutor-answer.test.mjs`
- `scripts/tutor-record-shapes.test.mjs`

The first three are the files this task writes: the census, the vocabulary list its new rows move, and
the record its own armed writer re-derives. The other seventeen are the pinned-file closure of
`scripts/navigation-blocking.test.mjs`, computed with the gate's own `pinnedFileIndex` rather than by
iterating the linter: `scripts/gate-integrity.test.mjs` is named by five suites and each of those by the
next, so the set above is the closure and not a wish list. None of them is edited here; each is declared
because the plan gate refuses a task that changes a file a suite names as a literal.

## Verify

```bash
node --test scripts/m067-verdict-claims.test.mjs scripts/guard-verdict-claims.test.mjs scripts/outlet-verdict-claims.test.mjs scripts/overlay-verdict-claims.test.mjs scripts/navigation-blocking.test.mjs scripts/tutor-signals-shapes.test.mjs
```

## Log

- pending
- Landed paths: `scripts/navigation-blocking.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `research/raw/m071-verdict-claims.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs` — each is read from this tree, ready.
