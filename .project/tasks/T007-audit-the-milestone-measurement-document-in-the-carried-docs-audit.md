---
id: T007
title: Audit the milestone measurement document in the carried docs audit
wave: 7
status: pending
deps: []
agent: null
base: null
worktree: null
task_branch: null
files:
- .project/research/DOCS-AUDIT.md
- scripts/docs-audit-disposition.test.mjs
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
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
---

# T007 — Audit the milestone measurement document in the carried docs audit

## Context

T001 measured this milestone's manifest and left the reading at `research/m071-manifest-measurement.md`.
It is a document of this repository, so the docs audit owns it: `scripts/docs-audit-disposition.test.mjs`
resolves the gate at `:661` and derives the inventory from this checkout at `:668` — the tracked Markdown
files under the repository's root, `.project/` excluded — and compares that list, as a set, with the
documents the audit covers.

At this head the two sets differ by exactly one path, and the suite reddens naming it:

```
AssertionError: the inventory the gate derives from D:\projects\sandbox\angular-ai-devtools\ must be
exactly the documents the head audit covers; ... is the primary its Repo root header names
  actual  - ... research/SYNTHESIS.md, + research/m071-manifest-measurement.md, research/spikes/README.md ...
```

Every other red in the build is a record a task re-derives; this one is a document nobody audited, which
is why it has a task of its own rather than a line in T004's window.

`.project/research/DOCS-AUDIT.md` is the audit the gate reads. Its `## Summary` table (`:9-15`) states the
counts the gate recomputes from the rows, its `## Doc:` sections carry the claim rows, and `## Descriptive
docs` lists the documents with no testable claim. The last claim section before `## Descriptive docs`
begins at `## Doc: research/spikes/README.md`, and the sections are in path order, so this milestone's
document sits between the `research/20-built-in-ai-without-flags.md` section and that one.

The measurement document states its own head (`baf5ac6409137f6216a7553d865cf2e2c054c098`), and every
claim this task records was measured against it while writing this brief: `git show
baf5ac64:scripts/recordings.json` is the eight-row array the document's table lists; `findstr /c:"m055-record-shapes"
scripts/guard-record-shapes.test.mjs` matches 0 lines while `scripts/tutor-record-shapes.test.mjs` matches
4; `scripts/navigation-blocking.test.mjs` derives its claim-list path from the bound branch and carries no
literal `m044-verdict-claims`; and `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`
matches `m070-answer-blocks` and `M070_CAPTURE` twice each.

## Approach

1. Add one `## Doc: research/m071-manifest-measurement.md` section in path order — after the
   `research/20-built-in-ai-without-flags.md` section, before `## Doc: research/spikes/README.md` — with a
   `| Claim | Type | Verdict | Evidence |` table. Five rows, every one `verified`, and each row's evidence
   names the document and the command or commit that decides it, so the audit reads as a measurement
   rather than a restatement:

   - the manifest carried the eight rows the table lists, decided by `git show <the stated head>:scripts/recordings.json`;
   - the four sides of the predicate the document states, decided by the suite that asserts the same four
     sides over the manifest the census reads;
   - the `m055` row's named suite mentioning the record zero times while the record's own command names a
     suite that mentions it four, decided by the two counts;
   - `research/raw/m044-verdict-claims.json`'s command naming a suite that derives the path from the bound
     branch instead of naming it, decided by that suite's own source;
   - the `m070` command naming its spec through an `--include` glob, decided by the two counts in that
     spec.

2. Move `## Summary`'s `verified` count by exactly the number of rows added (491 to 496). The gate
   recomputes the tallies from the body and refuses a Summary whose counts do not match, in either
   direction, so the count is stated rather than adjusted afterwards.
3. Add no `stale`, `aspirational` or `unverifiable` row and no `## Remediation queue` row: a queued claim
   is a claim this task did not answer, and the queue's numbering must stay unique and strictly
   increasing, so an added row would renumber history for nothing.
4. Run the suite and read the gate's own report: it must exit 0 over the head audit, state the inventory
   it derived from this checkout, and still queue the rows it queued before.

## Interface contract

None

## Intent coverage

- SC4

## Acceptance criteria

1. The gate's inventory derived from this checkout and the documents `.project/research/DOCS-AUDIT.md`
   covers are one set: `research/m071-manifest-measurement.md` is covered and nothing else moves, so
   `scripts/docs-audit-disposition.test.mjs` exits 0 with the gate reporting the derived inventory.
2. `## Summary`'s `verified` count equals the number of verified claim rows in the body, and no other
   Summary row moves.
3. Every row this task adds is `verified`, its type is one the gate names, and its evidence names
   `research/m071-manifest-measurement.md` plus the command or commit that decides it — a row whose
   evidence does not name the document is refused by the gate as an unaudited doc.
4. No `## Remediation queue` row is added, renumbered or reordered: the non-verified claim count is
   unchanged, and a queue row for a claim this task answered would be refused as a count mismatch.
5. The Verify below is green.

## Files

Every path this task may touch, and nothing else:

- `.project/research/DOCS-AUDIT.md`
- `scripts/docs-audit-disposition.test.mjs`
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
- `scripts/token-baseline.test.mjs`
- `scripts/tutor-answer.test.mjs`
- `scripts/tutor-record-shapes.test.mjs`
- `scripts/tutor-signals-shapes.test.mjs`

The first is the document this task writes; the second is the suite whose Verdict this task cures. The
other nineteen are the pinned-file closure of the first two, computed with the gate's own
`pinnedFileIndex` rather than by iterating the linter: `scripts/docs-audit-disposition.test.mjs` names
`.project/research/DOCS-AUDIT.md` as a literal, and `scripts/gate-integrity.test.mjs` is named by five
suites and each of those by the next, so the set above is the closure. None of the twenty suites is
edited here; each is declared because the plan gate refuses a task that changes a file a suite names as a
literal.

## Verify

```bash
node --test scripts/docs-audit-disposition.test.mjs
```

## Log

- pending
