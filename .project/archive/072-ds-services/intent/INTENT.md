# INTENT — M072 ds-services

Lane: standard · Milestone: ds-services (M072) · Branch: gsd-path/M072
Review panel: off
Finding skeptics: off
Surfaces: panel

## Goal

Give the panel the three presentational services it currently invents per
surface — toast, tooltip and clipboard — and one awaitable confirmation
gate, `confirm(request): Promise<boolean>`, rendered with the CDK dialog
instead of any page protocol.

## Verification target

The panel, driven in a browser instance through `control-ai-browsers`.
The Insurance Portal is not the target for this milestone and the reason
is nameable: these services live in our own panel, and the portal renders
the inspected application, not the panel that inspects it. The CDK
dialog's own stylesheet is part of what is verified, because the risk
section of the roadmap entry says it must be carried by the panel and
measured by the bundle budget. Where a panel route already exists
(`/lint`, `/router`, `/fields`), the surface that gains a control reuses
that route rather than adding one.

## Corrections

- C1 2026-12-14: measured before writing a criterion, and the entry's
  second criterion does not survive it as stated. `window.confirm`,
  `window.alert` and a bare `confirm(` appear **zero times** in
  `apps/` and `extension/` outside specs. An assertion that no surface
  calls a page protocol is therefore vacuously true today: it would pass
  against an empty grep. The criterion is rewritten to require a guard
  that reddens when a mutant adds such a call, naming the surface — an
  assertion that can fail — rather than an assertion about today's
  absence.
- C2 2026-12-14: measured, and it narrows scope in the milestone's
  favour. No clipboard writer exists: `extension/copy-to-agent.js:28-30`
  states in the module itself that it is not a clipboard writer and has
  no `document`, no `navigator.clipboard` and no `execCommand`. No toast
  or tooltip implementation exists. So the "one canonical implementation
  each" criterion is about preventing a second one from appearing beside
  the new one, not about unifying existing duplicates — there are none to
  unify.
- C3 2026-12-14: measured, and it turns an implication into a task.
  `package.json` carries `@angular/core ~22.1.0` and **no**
  `@angular/cdk` and no `@angular/material`. The CDK dialog this
  milestone's confirm gate is specified to use is therefore not
  installable without adding a dependency. That addition is in scope and
  pinned to the Angular minor already installed; its bundle cost is
  recorded by the existing budget suite in the same task that adds it,
  which is what the roadmap's risk row anticipated.

## Success criteria

1. `confirm(request)` resolves `true` when the dialog is accepted and
   `false` when it is dismissed, proven by driving both answers; a mutant
   that resolves a constant reddens naming the branch it collapsed.
2. No surface calls `window.confirm`, `window.alert` or a page protocol
   message, proven by a guard that reddens when a mutant adds one and
   names the file and line that added it.
3. Toast, tooltip and clipboard each have exactly one definition,
   reachable from a surface, and a mutant that copies one reddens naming
   both definitions — including the clipboard's own unavailable case,
   which reports `cannot-tell` rather than success or an exception.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
| --- | --- | --- | --- | --- |
| E1 | SC1 | precision | criterion SC1 | Accept and dismiss are the two answers of one gate; both are driven, because a gate that only ever resolves one of them is indistinguishable from a constant. |
| E2 | SC1 | boundary | criterion SC1 | Dismissal arrives as an explicit answer (Escape or the dialog's own dismiss path), not as a hang; a promise that never settles in a panel blocks the surface that awaited it. |
| E3 | SC2 | boundary | criterion SC2 | The absence of a page protocol is proved by a guard that can redden, because zero grep hits is evidence of nothing on the day the first one is added. |
| E4 | SC3 | empty | criterion SC3 | `navigator.clipboard` is absent outside a secure context; the service reports `cannot-tell` with the reason, never a success it cannot observe. |
| E5 | SC3 | boundary | criterion SC3 | Two definitions of one service is the failure this milestone exists to prevent; the mutant copies one and the assertion names both, so the message is the remedy. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
| --- | --- | --- | --- | --- |
| N1 | SC2 | render a confirmation with `window.confirm`, `alert` or a page protocol message | criterion SC2 | The roadmap's scope-out; a page modal cannot be styled, cannot be measured and cannot be driven from the panel's own tests. |
| N2 | SC3 | add a second toast, tooltip or clipboard implementation beside the canonical one | criterion SC3 | A per-surface inline banner is the same service written badly, and it is what "one canonical implementation" exists to forbid. |
| N3 | SC3 | report clipboard success the service did not observe | criterion SC3 | `cannot-tell` is reserved for exactly this: the API is absent or the write was not confirmed, and a claim of success would be the one lie this surface could tell. |
| N4 | SC2 | widen the guard by exempting a file or a pattern | criterion SC2 | An exemption is how a guard stops being a guard; if a file legitimately needs a page protocol, the criterion is wrong and is rewritten, not bypassed. |
| N5 | SC1 | settle the gate without an answer, or resolve a default on a timeout | criterion SC1 | A gate that resolves on its own is a constant with a delay: the caller cannot tell a dismissal from a decision not taken, and the criterion that both answers are driven would pass against a timer. |

## Constraints

- `@angular/cdk` is added pinned to the installed Angular minor
  (`~22.1.0`); no other dependency is added, and no `@angular/material`
  enters this milestone.
- The CDK dialog's stylesheet is imported where the panel is bootstrapped,
  so a dialog rendered inside the panel is styled rather than transparent.
- Clipboard writes go through `navigator.clipboard` only; no
  `execCommand` fallback, because a deprecated path that succeeds
  differently is a second implementation.
- Every suite that enumerates panel routes, services or the bundle budget
  is declared in the task that changes them; the `pinned-file` rule is
  read as a blocker, not an advisory.
- Every task that edits a `.ts` carries `npm run check` in its Verify.
- `npx prettier --check` on every touched file, with the result pasted.

## Open questions

- none for research: the three questions the measurement could have raised
  are answered above, and what remains is a task-level measurement (the
  bundle budget's headroom after the CDK import), not an open question.
