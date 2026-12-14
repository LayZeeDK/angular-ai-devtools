# Inspect delta — M073 `ds-harnesses`

Measured at `712a64ec97876a5b6f2dea8693031cf2420a5e7b` against the audit base
`2ece0b80ad8b8b78e337077a3592f663e7ab50e7`, recorded as `Audited HEAD` in
`.project/research/DOCS-AUDIT.md` (audited 2026-11-19). `git merge-base
--is-ancestor 2ece0b80 HEAD` exits 0, so the base is an ancestor of HEAD.

The audit is carried per-milestone and was not re-authored here. Its inventory is
114 `## Doc:` sections plus the 5 entries under `## Descriptive docs` — 119
audited documents.

`git diff --name-status 2ece0b80..HEAD` reports 941 path rows with rename
detection on and 960 with it off; the 19 renames are counted below as their add
and delete halves, so every number here is a path row and the buckets sum to 960.
Ten rows touch an audited document, 950 are non-audit paths.

## Audited documents that changed

| Status | Document | Audited as |
|--------|----------|------------|
| A | `.commandcode/skills/prove-console-cannot-tell/SKILL.md` | descriptive doc |
| A | `.commandcode/skills/prove-graph-serialize-closure/SKILL.md` | descriptive doc |
| A | `.commandcode/skills/prove-join-absence-folding/SKILL.md` | descriptive doc |
| A | `.commandcode/skills/prove-overlay-observer-purity/SKILL.md` | descriptive doc |
| A | `research/SYNTHESIS.md` | descriptive doc |
| A | `research/m071-manifest-measurement.md` | `## Doc:` section (claim table) |
| M | `.commandcode/taste/tooling/taste.md` | `## Doc:` section (claim table) |
| M | `.commandcode/taste/workflow/taste.md` | `## Doc:` section (claim table) |
| M | `AGENTS.md` | `## Doc:` section (claim table) |
| M | `plans/angular-ai-devtools-program-backlog.md` | `## Doc:` section (claim table) |

The six `A` rows post-date the audit base because they were written after it, and
the audit was extended in place over them inside this same delta: `a6f765d3`
audited `research/m071-manifest-measurement.md`, `d8f42cf4` audited the four proof
skills as descriptive documents, `a35b40c6` audited `research/SYNTHESIS.md` the
same way. Their content is inside the audit's inventory even though their
creation is inside this delta.

The four `M` rows are the documents whose audited text has moved since it was
audited: the audit's verdicts on those four cite lines and wording the current
files may no longer carry.

## Everything else that moved

| Bucket | Paths |
|--------|-------|
| `apps/` | 47 |
| `extension/` | 23 |
| `scripts/` | 67 |
| `spikes/` | 0 |
| `plans/` | 0 |
| `research/raw/` | 58 |
| `.project/` | 746 |
| outside the seven named buckets | 9 |
| **total non-audit paths** | **950** |

`spikes/` and `plans/` show 0 because the only `plans/` path that moved is the
audited backlog above.

`.project/` breaks down as 721 rows under `.project/archive/` (the shipment
archives `052-webmcp-audit` through `072-ds-services` — 20 archives, `056` has
none), and 25 outside it: 15 under `.project/research/` (the carried
`DOCS-AUDIT.md` modified, the M072 `INSPECT-DELTA.md` deleted as it moved into
the archive, and the 13 `parts/` rows — `chunk-01`…`chunk-06`, their
`.prose.bak` twins and `inventory.txt` — deleted by the same move), 4 task files
deleted under `.project/tasks/` (`T001`–`T003` moved into the archive, `T004`
retired with them), `.project/intent/INTENT.md` and `.project/plan/PLAN.md`
deleted with M072's archive, and 4 at the `.project/` root — `CHARTER.md`,
`LESSONS.md`, `ROADMAP.md`, `STATE.md`.

The 9 paths outside the seven named buckets are the four proof-skill programs
(`.commandcode/skills/prove-*/check.mjs`, `model.mjs`), `.githooks/pre-commit`,
`nx.json`, `package.json`, `package-lock.json`, and
`tests/held-out/fixture-explainers-unchanged.test.mjs`.

## What this does not claim

It does not claim that any code was re-audited. The 950 non-audit paths were not
read by this delta; each is covered by the milestone that changed it and by that
milestone's own wave reviews and gate, not by `DOCS-AUDIT.md`.

It does not claim that a changed audited document was re-read. The ten documents
above are listed by name and status only: this file records that their text moved
since the audit base, not what the new text says and not whether the audit's
verdicts on them still hold. No verdict in `DOCS-AUDIT.md` — verified, stale,
aspirational or unverifiable — was re-taken, and the audit's Summary, remediation
queue and user rulings are exactly as carried.

It does not claim the opposite either: a document absent from the table above is
not asserted to be unchanged in content, only to have no `git diff` row since
`2ece0b80`.

## Consequence for define

The intent for M073 should be written against the current text of these changed
documents:

- `.project/ROADMAP.md` — its M073 `ds-harnesses` entry (Goal, Scope in/out,
  three success criteria, one risk, `Open questions — none`) is this milestone's
  own source entry; the file is a non-audit row in this delta, so define reads it
  as it stands.
- `plans/angular-ai-devtools-program-backlog.md` — the program backlog row the
  design-system batch is drawn from; its audited text has moved, so its current
  wording governs.
- `AGENTS.md` — the pipeline's handoff and gate rules, including the rule that a
  mutant must redden: the language all three success criteria are written in.
- `.commandcode/taste/tooling/taste.md` and `.commandcode/taste/workflow/taste.md`
  — the tooling and workflow conventions the harness suite must follow.
- `research/SYNTHESIS.md` and `research/m071-manifest-measurement.md` — the record
  shapes and the manifest measurement a new suite's recordings and claims are held
  to; `research/raw/m072-ds-services-measurement.json` (non-audit, also new since
  the base) is the most recent measurement in that shape.
- The four `.commandcode/skills/prove-*/SKILL.md` documents, together with their
  `check.mjs`/`model.mjs` programs, if this milestone's gate runs those proofs: all
  eight paths are new since the audit base.
- `.project/research/DOCS-AUDIT.md` itself — carried, not re-authored, and extended
  in place since its `Audited HEAD` by `a6f765d3`, `d8f42cf4` and `a35b40c6`;
  define reads it as it stands.

No `evidence-codebase.md` is carried: inspect closed by measured delta, so the
harness work has this delta and the audit as its ground truth and the `apps/`,
`extension/` and `scripts/` changes M072 shipped as the surface it drives, none of
which this delta read.
