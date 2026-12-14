---
id: T007
title: Re-capture the teardown map after the census, then run the project verify
wave: 7
status: done
deps:
- T004
agent: build_T007
base: b07c187fd596688daa0f122dca6b4fa711b49aaf
worktree: null
task_branch: null
files:
- research/raw/m059-record-shapes.json
- research/raw/m071-verdict-claims.json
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

# T007 — Re-capture the teardown map after the census, then run the project verify

## Context

T004 re-derives `research/raw/m044-gate-shapes.json` after the last suite edit this milestone makes, and
that re-derivation inserts the `scripts/recordings-manifest.test.mjs` suite-diff row above the row
`research/raw/m059-record-shapes.json` cites. The map's `citations` hold one `{path, line, text}` entry
into that record, pinned at line 3594 — the `reason` of the `scripts/navigation-blocking.test.mjs`
suite-diff row — and the insertion moves it to 3607. Every citation the map holds is re-resolved against
the file it quotes by `scripts/teardown-leak-shapes.test.mjs`, so at T004's landing the map names a line
that no longer carries its text and that suite is red.

The map is not T004's: its `files:` stops at the shape record, the stability record and the suites, because
the plan gate counts the recordings one task authors and refuses a fourth — the map beside them would be
that fourth. It cannot be a task of its own before T004 either, because the record it cites does not exist
until T004 derives it. So the capture lands here, one landing after the census, and the project verify
lands with it: this is the first head in the milestone at which every record the verify reads is current,
which is why the verify is this task's and not T004's.

`research/raw/m071-verdict-claims.json` is declared for one reason and one only: the plan gate requires the
task that runs the project verify to declare the bound milestone's claim list, because the verify's first
leg opens it. T006 re-derives it and this task does not change it — a re-capture at this head would move no
byte, and the suite that owns it asserts exactly that.

## Approach

1. Read the map's own cure rather than deciding it: run `node --test scripts/teardown-leak-shapes.test.mjs`
   first and let it name the citation that moved (it prints, per citation, the file it quotes and the line
   its own number names). If the failure is anything other than the line this task exists to re-pin, stop
   and say so rather than re-capturing over a different defect.
2. `M059_CAPTURE=1 node --test scripts/teardown-leak-shapes.test.mjs` and read what it reports: the map is
   written by its own armed writer, never by hand, and the writer refuses a candidate that is not the fixed
   point of its own pin.
3. Run the armed command a second time and compare the file's bytes: a second armed run moves no byte. Then
   run the suite unarmed; it must be green and must state the citation it re-resolved.
4. Run the project verify — its command is the `Project verify:` line of PLAN.md's `## Config`, character
   for character, behind the map's own default run, which is what names this task in the plan — in the
   background, because it runs the held-out corpus one suite at a time and takes longer than a turn. Its
   exit code is recorded with its output; it is not claimed.
5. Land only on a green verify at the head being landed: this task's `capture.head` must be that head, and
   a re-capture after any further edit is a re-run of steps 2 to 4, not an amendment of the record.

## Interface contract

None

## Intent coverage

- SC4

## Acceptance criteria

1. `research/raw/m059-record-shapes.json` is re-captured by `M059_CAPTURE=1 node --test
   scripts/teardown-leak-shapes.test.mjs` at this head, and every citation it holds into
   `research/raw/m044-gate-shapes.json` is the line its own number names: the `{path, line, text}` entry
   states 3607 and its text is what that line carries in the record T004 landed.
2. A second armed run writes nothing and moves no byte, and a default run of the same suite is green — so
   the capture is the fixed point of its own pin rather than a snapshot.
3. No line, seal, tolerance or exclusion list of the map is edited by hand: `git diff` on
   `research/raw/m059-record-shapes.json` shows the moved citation, its byte count and the head it was
   captured at, and nothing else.
4. The project verify exits 0, its command is exactly the `Project verify:` line, and its output at this
   head shows the census, both re-derived records, the re-captured map and the widened manifest green in
   one run.
5. `research/raw/m071-verdict-claims.json` is unchanged by this task, and its own suite's default run is
   green in the same verify.

## Files

Every path this task may touch, and nothing else:

- `research/raw/m059-record-shapes.json`
- `research/raw/m071-verdict-claims.json`
- `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`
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
- `scripts/recordings-manifest.test.mjs`
- `scripts/teardown-leak-shapes.test.mjs`
- `scripts/teardown-leak.test.mjs`
- `scripts/token-baseline.test.mjs`
- `scripts/tutor-answer.test.mjs`
- `scripts/tutor-record-shapes.test.mjs`
- `scripts/tutor-signals-shapes.test.mjs`

The first is the record this task re-captures by its own armed writer. The second is the claim list the
plan gate requires the task that runs the project verify to declare; this task reads it and does not
change it. The other twenty-one are the pinned-file closure of those two, computed with the gate's own
`pinnedFileIndex` rather than by iterating the linter: `research/raw/m059-record-shapes.json` is named as a
literal by `scripts/teardown-leak.test.mjs` and
`apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/gate-integrity.test.mjs` is named by five
suites and each of those by the next, and `scripts/teardown-leak-shapes.test.mjs` is the suite that writes
the map. None of the twenty-one is edited here; each is declared because the plan gate refuses a task that
changes a file a suite names as a literal.

## Verify

```bash
node --test scripts/teardown-leak-shapes.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test
```

## Log

- pending
- Landed paths: `research/raw/m059-record-shapes.json`, `research/raw/m071-verdict-claims.json`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
