# Inspect delta — M071 `recordings-manifest-truth`

Measured at `4f919ebe` against the audit base `2ece0b80` recorded in
`.project/research/DOCS-AUDIT.md`.

## Audited documents changed since the audit base

Eight paths that carry prose or skill contracts changed:

- `.commandcode/skills/prove-console-cannot-tell/SKILL.md`
- `.commandcode/skills/prove-graph-serialize-closure/SKILL.md`
- `.commandcode/skills/prove-join-absence-folding/SKILL.md`
- `.commandcode/skills/prove-overlay-observer-purity/SKILL.md`
- `.commandcode/taste/tooling/taste.md`
- `.commandcode/taste/workflow/taste.md`
- `AGENTS.md`
- `plans/angular-ai-devtools-program-backlog.md`

## Everything else that moved

845 further paths changed across the same range: `apps/`,
`extension/`, `scripts/`, `spikes/`, `research/raw/`, `packages/`,
`.project/` and the four milestones shipped since the audit
(M067–M070).

## What this records, and what it does not

It records that the audit's document set is intact apart from the
eight files above, so a full re-audit is not warranted before M071's
define.

It does **not** claim that any changed code path was audited. The
845 code and artefact paths are covered by the milestones that
changed them and by their own wave reviews, not by `DOCS-AUDIT.md`.
