# Inspect delta — M077 `storybook-story-explain`

Measured at `fa47300312f72fc310949b10df1b07798f8f6b6e` against the audit base
`2ece0b80ad8b8b78e337077a3592f663e7ab50e7`, recorded as `Audited HEAD` in
`.project/research/DOCS-AUDIT.md` (audited 2026-11-19). `git merge-base
--is-ancestor 2ece0b80 HEAD` exits 0, so the base is an ancestor of HEAD.

The audit is carried per-milestone and was not re-authored here. Its inventory is
114 `## Doc:` sections plus the 5 entries under `## Descriptive docs` — 119
audited documents.

`git diff --name-status 2ece0b80..HEAD` reports 1149 path rows (1130 with rename
detection on; the 19 renames are counted below as their add and delete halves, so
every number here is a path row). Ten rows touch an audited document, 1139 are
non-audit paths.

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
the audit was extended in place over them: `a6f765d3` audited
`research/m071-manifest-measurement.md`, `d8f42cf4` audited the four proof skills
as descriptive documents, `a35b40c6` audited `research/SYNTHESIS.md` the same way.
Their content is inside the audit's inventory even though their creation is inside
this delta.

The four `M` rows are the documents whose audited text has moved since it was
audited: the audit's verdicts on those four cite lines and wording the current
files may no longer carry.

## Everything else that moved

| Bucket | Paths |
|--------|-------|
| `apps/` | 64 |
| `extension/` | 30 |
| `scripts/` | 83 |
| `spikes/` | 0 |
| `plans/` | 0 |
| `research/raw/` | 66 |
| `.project/` | 887 |
| outside the seven named buckets | 9 |
| **total non-audit paths** | **1139** |

`spikes/` shows 0 because no `spikes/` path moved at all. `plans/` shows 0
because the only `plans/` path that moved is the audited backlog above, and both
`research/` paths outside `research/raw/` that moved are the two audited documents
`research/SYNTHESIS.md` and `research/m071-manifest-measurement.md`.

`.project/` breaks down as 862 rows under `.project/archive/` (24 milestone
archives, `052-webmcp-audit` through `076-storybook-story-gap`, with no `056`),
15 under `.project/research/` (the carried `DOCS-AUDIT.md` modified, and the
research assembly retired: `INSPECT-DELTA.md`, `parts/chunk-01.md` …
`chunk-06.md`, the six matching `chunk-0N.prose.bak.md` files and
`parts/inventory.txt`), 4 task files under `.project/tasks/`, `.project/intent/INTENT.md`
and `.project/plan/PLAN.md` (all retired with M052's archive, `9e652674`), and
4 at the `.project/` root — `CHARTER.md`, `LESSONS.md`, `ROADMAP.md`, `STATE.md`.

The 9 paths outside the seven named buckets are the four proof-skill programs
(`.commandcode/skills/prove-console-cannot-tell/check.mjs`,
`.commandcode/skills/prove-graph-serialize-closure/model.mjs`,
`.commandcode/skills/prove-join-absence-folding/check.mjs`,
`.commandcode/skills/prove-overlay-observer-purity/model.mjs`),
`.githooks/pre-commit`, `nx.json`, `package.json`, `package-lock.json` and
`tests/held-out/fixture-explainers-unchanged.test.mjs`.

## What this does not claim

It does not claim that any code was re-audited. The 1139 non-audit paths were not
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

The intent for M077 should be written against the current text of these changed
documents:

- `AGENTS.md` — the pipeline's handoff and gate rules; its audited text has moved,
  so its current wording governs the story-explain panel surface and its named
  absence state.
- `.project/ROADMAP.md` — the M077 `storybook-story-explain` entry at
  `ROADMAP.md:2617` is this milestone's own source line (goal, in/out scope,
  three success criteria, open questions `none`, `Status: pending`, surface
  `panel`); it is `.project/` bookkeeping, not an audited document.
  `plans/angular-ai-devtools-program-backlog.md` also moved but carries no
  `storybook-story-explain` row (`grep -n storybook-story-explain` matches only
  `ROADMAP.md:2617`), so the roadmap is where the entry lives.
- `.commandcode/taste/tooling/taste.md` and `.commandcode/taste/workflow/taste.md`
  — the tooling and workflow conventions the story-explain panel surface and its
  named absence state must follow.
- `research/SYNTHESIS.md` and `research/m071-manifest-measurement.md` — the record
  shapes and the manifest measurement a new suite's recordings and claims are held
  to.
- The four `.commandcode/skills/prove-*/SKILL.md` documents, together with their
  `check.mjs`/`model.mjs` programs, if this milestone's gate runs those proofs: all
  eight paths are new since the audit base.
- `.project/research/DOCS-AUDIT.md` itself — carried, not re-authored, and extended
  in place since its `Audited HEAD`; define reads it as it stands.
