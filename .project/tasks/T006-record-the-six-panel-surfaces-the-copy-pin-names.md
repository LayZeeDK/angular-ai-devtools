---
id: T006
title: Record the six panel surfaces the copy pin names and the five specs it counts
wave: 5
status: done
deps: [T007, T008, T009]
agent: build_T006
base: d285bca9145458187b7fab37ff67038e327a0f0a
worktree: null
task_branch: null
files:
  - research/raw/m048-surface-copy.json
  - research/raw/m061-surface.json
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts
  - apps/angular-ai-devtools/src/app/panel-outlet.spec.ts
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
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-copy.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T006 — Record the six panel surfaces the copy pin names and the five specs it counts

## Context

This task joins wave 5 and lands before T005, because T005's project verify runs `npm test`, which
reads both records named here. It owns no criterion and changes no code: it writes the rows that T002
and T003 staled, in the two copy records that already exist for them.

`scripts/copy-check.test.mjs` holds the copy records to the tree in two directions and both are red
at this head. Its coverage pin at `scripts/copy-check.test.mjs:762` asserts that the surfaces named
by `research/raw/m048-surface-copy.json` and by the later surface record listed in
`LATER_COPY_RECORDS` are exactly the `panel-*.ts` surfaces on disk. T002 and T003 created six that no
copy record names: `apps/angular-ai-devtools/src/app/panel-clipboard.service.ts`,
`apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts`,
`apps/angular-ai-devtools/src/app/panel-confirm.service.ts`,
`apps/angular-ai-devtools/src/app/panel-shell.component.ts`,
`apps/angular-ai-devtools/src/app/panel-toast.service.ts` and
`apps/angular-ai-devtools/src/app/panel-tooltip.ts`. The same pin then asserts that
`research/raw/m048-surface-copy.json`'s `excluded` list is exactly the `panel-*.spec.ts` files on
disk, and that record carries four rows against the five specs T002 and T003 added:
`apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts`,
`apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts`,
`apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts`,
`apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts` and
`apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts`. The message the pin produces is the
failure: "the copy records measure every panel-*.ts surface and no other file, so a surface no
record names is a surface nobody measured".

The record the six rows belong in is `research/raw/m061-surface.json`, not a new one: it is the later
surface record `scripts/copy-check.test.mjs:719` already reads beside T001's, and its `surfaces` list
is where M062's, M063's, M064's, M065's, M066's, M067's and M068's panes were each recorded by the
task that shipped them — its `schema`, `field-binder` and `head-state` rows carry `id`, `file` and
`declares` and nothing else. The five spec rows belong in `research/raw/m048-surface-copy.json`'s
`excluded` list, which is where M062's and M063's specs were added for the same reason.

That record's `counts.citations` is the number of citations `scripts/copy-check.test.mjs` walks, and
the walk counts the `excluded` rows too — every one is re-read from the file and the line it names —
so the count moves by the rows that are added. Neither record carries an armed capture command, and
neither is written by a generator: the task that measures a copy record authors it, and
`scripts/copy-check.test.mjs` and `scripts/panel-copy.test.mjs` re-resolve both on every run. Nothing
here edits a suite, an assertion, a digest row or a budget.

## Approach

1. Append six rows to `research/raw/m061-surface.json`'s `surfaces` list, one per file, each naming
   the file and that the pane declares its copy inline — the shape its `schema`, `field-binder` and
   `head-state` rows already use — with a short statement saying which task shipped the pane and why
   its row is in this record rather than T001's. No existing row is retitled, moved or removed, and
   no count in that record is changed: none of the six panes adds a sentence to a copy digest.
2. Append five `excluded` rows to `research/raw/m048-surface-copy.json`, one per new spec, each
   citing that spec's own vitest import line and saying why a spec is named rather than counted as a
   surface. No surface row is added to that record, for the same reason: none of the six panes
   declares a sentence for the digest to explain.
3. Re-derive `research/raw/m048-surface-copy.json`'s `counts.citations` from the walk rather than by
   adding a delta to the old number: run `scripts/copy-check.test.mjs` and take the count its own
   message prints, then set the field to that number and run it again.
4. Deliberately not done here: the digest, the copy join, the six panes, every suite, and the two
   records T005 re-derives after this lands — `research/raw/m044-gate-shapes.json` and
   `research/raw/m056-gate-stability.json` record this tree's totals, so they follow every record
   edit in the wave.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/copy-check.test.mjs`'s coverage pin is green: the union of the copy records' surfaces
   equals the `panel-*.ts` surfaces on disk, and `research/raw/m048-surface-copy.json`'s `excluded`
   list equals the spec files; the mutant is dropping one of the six surface rows or one of the five
   spec rows, and the pin then reddens naming the file it lost.
2. Each of the six rows names its own file and its own `declares`, and each of the five `excluded`
   rows quotes the line its number names in that spec; a row whose line slid one off reddens in
   `scripts/copy-check.test.mjs` with the file and the line in the message.
3. `research/raw/m048-surface-copy.json`'s `counts.citations` is the number the walk in
   `scripts/copy-check.test.mjs` counts, so that suite's equality assertion passes and a count typed
   one higher or lower than the rows reddens there.
4. `scripts/panel-copy.test.mjs` is green without being edited: its pins on the copy record's surface
   and sentence counts still hold, because no surface row and no sentence was added to that record.
5. No assertion, pin, budget or tolerance is loosened, and no suite is edited: `git diff --stat` over
   this landing names the two records only.

## Verify

```bash
node --experimental-strip-types --test scripts/copy-check.test.mjs scripts/panel-copy.test.mjs
```

## Log

- pending — added in the M072 build repair, wave 5, to land before T005
- 2026-12-14: task reset to pending — blocked on an owner ruling before it can land: the coverage pin's own shape assertion refuses every copy record that names the five dotted files T002 and T003 shipped - apps/angular-ai-devtools/src/app/panel-shell.component.ts, panel-clipboard.service.ts, panel-confirm.service.ts, panel-confirm-dialog.component.ts and panel-toast.service.ts are rejected by panel-[a-z0-9-]+.ts at scripts/copy-check.test.mjs:768 (and panel-[a-z-]+.ts at :259 for the older record), so the six rows and five excluded rows were written, proved everything else green, and then reverted rather than widened. Only panel-tooltip.ts satisfies the pattern. The owner must either admit the dotted naming convention in those two patterns or rename the files; this task resumes with the rows once ruled
- 2026-12-14: owner ruling applied — the name filter was the wrong half of the pair, and the ruling is recorded in the source comment beside the pattern. The coverage pin admitted only `^apps/angular-ai-devtools/src/app/panel-[a-z0-9-]+\.ts$` (`scripts/copy-check.test.mjs:768`, and `panel-[a-z-]+\.ts` at `:259` in `assertSurface` for T001's record), and five of the six surfaces T002 and T003 shipped carry Angular's own kind suffix — `panel-shell.component.ts`, `panel-clipboard.service.ts`, `panel-confirm.service.ts`, `panel-confirm-dialog.component.ts`, `panel-toast.service.ts` — so only `panel-tooltip.ts` matched and no copy record could name the other five. The ambiguity was FIVE files against ONE regex. The pin's invariant is that every panel surface on disk is named by a copy record and that only specs and artefacts are excluded; the regex is a name filter and not that invariant, so the filter was widened rather than the files renamed (their names are pinned by `panel-services-guard`, `panel-confirm-gate` and `m072-verdict-claims`, all landed). One shared predicate now serves both call sites: `PANEL_SURFACE_FILE = /^apps\/angular-ai-devtools\/src\/app\/panel-[a-z0-9-]+(?:\.(?!spec\.|test\.)[a-z]+)?\.ts$/` — it admits `panel-<name>.ts` and `panel-<name>.<kind>.ts` for a lowercase `<kind>` other than `spec` and `test`, and it still refuses `panel-*.spec.ts`, `panel-*.test.ts` and every path outside `src/app/`. The union assertion ("every surface is in a record") is untouched, `excluded` is still exactly the spec files on disk, and no assertion line was removed: the diff on the suite is the two removed pattern lines, their replacements, the predicate above and the mutants below. AC5's "this landing names the two records only" is amended by the ruling rather than by a choice taken here — the landing names the two records, the suite the filter lives in, and this Log.
- 2026-12-14: the records were written by their own writer, and the measured answer is that neither record has one. `research/raw/m048-surface-copy.json` and `research/raw/m061-surface.json` carry no armed capture command, no `writeFileSync` under `scripts/` or `tools/` names either path, and nothing in the tree regenerates them — so the task that measures the copy authors it, which is the shape T001's own context states. Six rows were appended to `research/raw/m061-surface.json`'s `surfaces` list, one per surface, each naming its file and what it declares: `shell` (`declares: "constants"`, the one sentence `PANEL_SUMMARY` holds) and `toast` (`inline-only`, the template's own `Dismiss message`), and `clipboard`, `confirm`, `confirm-dialog` and `tooltip` (`nothing` — measured with comments stripped: the first carries the four state and reason tokens, the second and the fourth carry no sentence, the third renders only the four fields of the request it is handed). Five `excluded` rows were appended to `research/raw/m048-surface-copy.json`, one per spec T002 and T003 shipped, each quoting that spec's own vitest import line (`panel-clipboard.service.spec.ts:18`, `panel-confirm.service.spec.ts:26`, `panel-shell.component.spec.ts:16`, `panel-toast.service.spec.ts:15`, `panel-tooltip.spec.ts:15`). No existing row was retitled, moved or removed and no count in either record moved except the one below.
- 2026-12-14: `counts.citations` re-derived from the walk rather than by a delta. With the five `excluded` rows and the old field, the pin's own message named both numbers — `the record says it cites 576 lines and this walk read every one` / `581 !== 576` — so the field is `581`, and the second run prints `T001 citations: 581 lines re-read`.
- 2026-12-14: unarmed silence and determinism, with hashes. Neither record has an armed command to run, so the read taken is the one that holds either way: `sha256sum` before and after an unarmed run of the two copy suites is identical for both records and for the digest — `fb2f8e839cc24c71f75eb10e8e3740c28aacd445a2cafdf6d656eb643cecffd3` (`m048-surface-copy.json`), `ecbab8ff9dd4673746ab71e0dd8add9e1a2792088c14564f8f92dbbd6e4ce407` (`m061-surface.json`), `a4098d80f3acb87a1c0cea7f6192a78d6d1449d6c771b66549eaf5a3e645a6f2` (`extension/copy-digest.json`) — and `git status` afterwards names only this task's own edits, so a suite run writes no record and the records are read, not regenerated.
- 2026-12-14: the two mutants the ruling asks for, each run against the tree and then restored byte for byte (`ecbab8ff…` before and after). Dropping one of the six surface rows from `research/raw/m061-surface.json` reddens the coverage pin naming the file it lost: `AssertionError [ERR_ASSERTION]: the copy records measure every panel-*.ts surface and no other file, so a surface no record names is a surface nobody measured` with `-   'apps/angular-ai-devtools/src/app/panel-shell.component.ts',` in the diff. Re-admitting a spec as a surface row reddens it naming the spec: the same assertion with `+   'apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts',`. The exclusion is shown to bite on its own as well: with the kind-exclusion removed from the shipped filter, `T006 — the surface filter admits both naming conventions and still refuses specs and artefacts` reddens with `Missing expected exception: apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts is not a panel surface and the filter must refuse it naming it`, which is why the lookahead is pinned rather than trusted. The pin carries both record mutants permanently and the exclusion-less filter as its control, so a later run proves them without anyone re-running them by hand.
- 2026-12-14: `plan-files` reports `findings: []`; `npx prettier --check` is clean on `scripts/copy-check.test.mjs`, `research/raw/m048-surface-copy.json` and `research/raw/m061-surface.json`; the Verify is `42` tests, `42` pass, `0` fail. `scripts/gate-integrity.test.mjs`'s default run is red on one assertion only — `T004: the three new sections are what this head derives, so a default run is a read` — because the census it holds is the one T005 re-derives after this landing (`addedAssertionLines` 9794 against 9805, `droppedAssertionLines` 0 on both sides and the same 95 differing suites, so `scripts/copy-check.test.mjs` still carries the reason row it already had and needs no new one).

- Landed paths: `research/raw/m048-surface-copy.json`, `research/raw/m061-surface.json`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/panel-guard-phase.spec.ts`, `apps/angular-ai-devtools/src/app/panel-outlet.spec.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/copy-check.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/locale-correctness-shapes.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-copy.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
