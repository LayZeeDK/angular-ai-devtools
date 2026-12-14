# Inspect delta — M070 ds-explainer-shell

The docs audit in force is `.project/research/DOCS-AUDIT.md`, **audited HEAD `2ece0b80`** on 2026-11-19 across 113
documents: 491 verified, 61 stale, 0 aspirational, 200 unverifiable.

This inspect re-measures that audit against the current head rather than repeating it, because the audit's own
document list can be compared to the changed paths exactly.

## Measured

```
paths changed since 2ece0b80:          794
audited documents among them:            4
```

The four, each named with what changed:

| Document | What changed | Why the milestone needs it re-read |
|---|---|---|
| `AGENTS.md` | the `## Programmes` section was added, and the programme's own sequence recorded there | it governs how M070's intent, plan and ship are run, so a stale reading would misstate the sequence |
| `plans/angular-ai-devtools-program-backlog.md` | rulings **A10** and **A11**: the design system is Generation 4, comes after `angular/components`, and is a subset bounded by what shipped features use | M070 is the second design-system entry, so the ruling that sizes the DS is the one that scopes it |
| `.commandcode/taste/tooling/taste.md` | taste learnings recorded by the tool, not hand-written | recorded so the list is complete, not because M070 reads it |
| `.commandcode/taste/workflow/taste.md` | taste learnings recorded by the tool, not hand-written | same |

The remaining 790 changed paths are outside the audit's document list: `.project/` bookkeeping, `scripts/`,
`extension/`, `apps/`, `research/raw/`, `.commandcode/skills/` and the hooks.

## What this does not claim

It does not claim the code was audited. The audit covers documents; a changed `extension/*.js` or `apps/**` file is
outside it by construction, and neither the audit nor this delta says anything about them. M070's own first task
measures what the panel renders before any shell exists, which is the only claim about code a milestone should make
from an inspection.

It also does not claim the 200 unverifiable rows were resolved. They carry one generic suggested action each, which was
recorded during M069 as a real follow-up rather than a clean result.

## Verdict

The audit stands, with four documents to be read at their current text rather than the audited one. No document was
deleted, and no audited document's verdict changes by this delta being written.
