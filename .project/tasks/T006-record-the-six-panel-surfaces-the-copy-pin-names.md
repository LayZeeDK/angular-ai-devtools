---
id: T006
title: Record the six panel surfaces the copy pin names and the five specs it counts
wave: 5
status: pending
deps: [T007, T008, T009]
agent: null
base: null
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
