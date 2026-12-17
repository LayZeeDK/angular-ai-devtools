# Inspect delta — M082 `trigger-payoff`

Measured at `21e07a8efb9c2bf5e76562120cc3011787d47de8` against the audit base
`fa3fe66d089367206dca0d67a95f8aeee7cbebcd`, recorded as `Audited HEAD` in
`.project/research/DOCS-AUDIT.md`. `git merge-base --is-ancestor
fa3fe66d089367206dca0d67a95f8aeee7cbebcd HEAD` exits 0, so the base is an
ancestor of HEAD.

The audit is carried per-milestone and was not re-authored here. Its inventory is
114 `## Doc:` sections plus the 5 entries under `## Descriptive docs` — 119
audited documents.

`git diff --name-status --no-renames fa3fe66d..HEAD` reports 103 path rows. One
row touches an audited document, 102 are non-audit paths.

## Audited documents that changed

| Status | Document | Audited as |
|--------|----------|------------|
| M | `plans/angular-ai-devtools-program-backlog.md` | `## Doc:` section (claim table) |

The one `M` row is the document whose audited text has moved since it was audited:
the audit's verdict on it cites lines and wording the current file may no longer
carry. It changed during M081 `defer-payload-cost` (the roadmap ruling edits made
before this milestone's branch existed).

## Everything else that moved

| Bucket | Paths |
|--------|-------|
| `apps/` | 8 |
| `extension/` | 1 |
| `scripts/` | 24 |
| `spikes/` | 0 |
| `plans/` | 0 |
| `research/raw/` | 11 |
| `.project/` | 58 |
| outside the seven named buckets | 0 |
| **total non-audit paths** | **102** |

`spikes/` shows 0 because no `spikes/` path moved at all. `plans/` shows 0
because the only `plans/` path that moved is the audited backlog above, and no
`research/` path outside `research/raw/` moved.

`.project/` breaks down as 54 rows under `.project/archive/` (the shipped
`081-defer-payload-cost` archive and its predecessors), 4 at the `.project/`
root — `CHARTER.md`, `ROADMAP.md`, `STATE.md` and `research/DOCS-AUDIT.md`
(carried, modified) — and the remaining rows of the M081 shipment and handoff.

The 102 non-audit paths are the M081 `defer-payload-cost` landing (its suites,
extension module, panel surface and records), plus the milestone bookkeeping.

## What this does not claim

It does not claim that any code was re-audited. The 102 non-audit paths were not
read by this delta; each is covered by the milestone that changed it and by that
milestone's own wave reviews and gate, not by `DOCS-AUDIT.md`.

It does not claim that a changed audited document was re-read. The one document
above is listed by name and status only: this file records that its text moved
since the audit base, not what the new text says and not whether the audit's
verdict on it still holds. No verdict in `DOCS-AUDIT.md` — verified, stale,
aspirational or unverifiable — was re-taken, and the audit's Summary, remediation
queue and user rulings are exactly as carried.

It does not claim the opposite either: a document absent from the table above is
not asserted to be unchanged in content, only to have no `git diff` row since
`fa3fe66d`.

## Consequence for define

The intent for M082 should be written against the current text of the changed
audited document:

- `plans/angular-ai-devtools-program-backlog.md` — the programme backlog; its
  audited text has moved, so its current wording (including the M082 roadmap
  entries and rulings) governs what the backlog says about this milestone.
- `.project/ROADMAP.md` — the active roadmap entry is `M082 — trigger-payoff` at
  `.project/ROADMAP.md:2768` (goal: "Explain what a defer trigger bought, naming
  the trigger that fired and the block it moved."; in-scope the trigger that fired
  and block state from the defer block record, a panel surface rendering the
  trigger, payoff and block state from a short fact list, a named cannot-tell
  state when no trigger was observed; out-of-scope a page-side control, code
  generation, guessing which trigger fired, DOM added to the page; three success
  criteria; risks naming that spike DEF-S2 is unrun and that the defer record
  carries no timings; open question `[RESEARCH] DEF-S2: unrun; what it finds sets
  this milestone's shape`; `Depends on: [M020]`; `Programme: Generation 5 · Batch:
  4-5 · Group: @angular/core`; `Surfaces: panel`; `Status: pending`; `Archive:
  null`; `Integrated: null`); it is `.project/` bookkeeping, not an audited
  document.
- `.project/research/DOCS-AUDIT.md` itself — carried, not re-authored, and
  extended in place since its `Audited HEAD`; define reads it as it stands.

The M081 `defer-payload-cost` code and suites (the defer block record, the pure
join `extension/defer-payload-cost.js`, the `defer-payload-cost` panel surface and
the armed records) are the current text this milestone builds on; they are not
audited documents.
