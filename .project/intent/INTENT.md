# INTENT — M070 ds-explainer-shell

Lane: standard · Milestone: ds-explainer-shell (M070) · Branch: gsd-path/M070
Review panel: off
Finding skeptics: off
Surfaces: design system

## Goal

Six explainer surfaces render their answer through one shared shell instead of six local copies, and what each of them
renders is pinned by a record taken before the move — because the suites that exist today pin almost none of it.

## Verification target

The panel's own routes, rendered through the app's `TestBed` harness, on the Insurance Portal first where a surface
renders there, with the fixture only where the portal carries no such surface.

## Corrections

- C1 2026-11-25: measured before writing any criterion — the entry's sentence names its own parts and two of the five are not shared. Exactly **six** components carry an Explain button (`data-testid="explain"` in all six: `n1-update-cause`, `n2-signal-provenance`, `n3-di-doctor`, `error-explainer`, `interop`, `stale-view`), so "six" holds. A picker appears in **three** of them (`<select` in n1, n2, n3) and a chain in **two** (n1, n2). A shell that owned a picker or a chain would force the other three to grow one or carry an empty slot, so the shell owns what all six share — the answer block, the explain affordance and the state region — and the picker and chain stay with the surface.
- C2 2026-11-25: measured — the six carry **three different** answer blocks, not one: `@if (answer()) { <p data-testid="ai-answer">{{ answer() }}</p> }` in n3 and error-explainer, `@if (cachedAnswer()) { <p class="ai-answer" data-testid="ai-answer">…</p> }` in n1 and n2, and `@if (svc.answer()) { <p data-testid="ai-answer">{{ svc.answer() }}</p> }` in interop and stale-view. Two of the three carry a `class` the others do not, so "one shell" is a decision about which of the three shapes survives, and the record below is what makes that decision observable rather than a restyle.
- C3 2026-11-25: measured — the entry's "asserted by the existing surface suites unchanged" cannot prove what it claims. The six have **two** component specs between them (`n1-update-cause.component.spec.ts`, 18 lines, one test; `n3-di-doctor.component.spec.ts`, 12 lines, one test named "creates"), and **no** spec anywhere under `apps/angular-ai-devtools/src/app` names `ai-answer` or `data-testid="explain"`. So the rendered output is unpinned: a shell could change the answer block and every existing suite would stay green. The record is therefore the milestone's first task, and SC2 is proved against it rather than against suites that do not assert it.

- C4 2026-11-26: measured by T003, which stopped and reverted rather than landing — SC2's "byte-identical" oracle is unsatisfiable for **any** template refactor of these six files, and the milestone's mechanism was mis-chosen in decide. The record pins Angular's compiled content attribute `_ngcontent-a-c<id>`, which is derived from the component's own compiled source and therefore moves on every edit, including edits to markup the move does not touch: after a template-only edit of `n1-update-cause.component.ts` its affordance read `_ngcontent-a-c3070852431` in the record and `_ngcontent-a-c3715196459` live. Separately, the `answerBlock(value, className)` shape T002 implemented returns a runtime HTML string, which can only be rendered through `[innerHTML]`; that path loses `data-testid` to the sanitizer (`VALID_ATTRS` in `@angular/core` carries no `data-*`), loses the compiled content attribute so `.ai-answer[_ngcontent-…]` styling stops matching, and needs `@angular/platform-browser` for the bypass, which reddens the held-out harness from 4 to 7. The mechanism the research actually pointed at — `error-explainer.component.ts:21` — interpolates at **source** level, where Angular still compiles the element. So SC2 is re-expressed below as identity after excluding the compiler's content attribute, with the exclusion itself asserted, and the mechanism becomes a compiled one.

## Success criteria

1. All six surfaces render their answer through one shell, and a mutant that reintroduces a local answer block in any one
   of them reddens naming that surface.
2. Each surface's answer block and explain affordance are identical to the record taken before the move once the
   compiler's own content attribute is excluded, with the exclusion asserted as the only difference permitted — and the
   two component specs left unedited.
3. The shell has exactly one definition; a mutant that adds a second reddens naming both files.
4. The shell carries no picker and no chain of its own, and a mutant that gives it either reddens naming the surface
   whose own picker it would replace.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
| --- | --- | --- | --- | --- |
| E1 | SC1 | empty | criterion SC1 | A surface whose answer is null renders no answer block at all, so the shell renders an absence rather than an empty paragraph. |
| E2 | SC2 | ordering | criterion SC2 | The record is written before the first surface moves, so every claim of identity compares against a pre-move reading rather than a post-move one. |
| E3 | SC3 | boundary | criterion SC3 | One definition means one module the six import; a copy inside a component is a second definition even when it is byte-identical. |
| E4 | SC4 | boundary | criterion SC4 | A surface keeps its own picker and its own chain, and the shell renders neither on its behalf. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
| --- | --- | --- | --- | --- |
| N1 | SC2 | edit, retune or delete an existing assertion to make the move land | criterion SC2 | The two component specs stand as they are; a change that needs one of them relaxed does not land. |
| N2 | SC1 | give the shell a fifth responsibility the six do not share | criterion SC1 | No picker, no chain and no answer text of its own; the surface supplies what the shell renders. |
| N3 | SC2 | restyle a surface beyond what routing its answer through the shell requires | criterion SC2 | The rendered result is unchanged, including the `class` an answer block carries today. |
| N4 | SC3 | keep a local copy beside the shell "for now" | criterion SC3 | One definition or the landing does not happen. |
| N5 | SC4 | invent a picker or a chain for the three surfaces that carry neither | criterion SC4 | Three of six have a picker and two have a chain; growing the others is a rendered change this entry does not licence. |

## Constraints

- The shell is an Angular component in `apps/angular-ai-devtools/src/app/` that the six import; no new package and no
  `@angular/material` or `@angular/cdk` dependency, which A11 defers.
- The recording of the six surfaces' answer blocks is written only by an explicit capture (`M070_CAPTURE=1`) and read by
  every default run.
- Every suite that enumerates the panel's routes or surfaces is declared in the task that changes it, and a
  `pinned-file` warning is read as a blocker.
- A suite this milestone adds owes the census its `SUITE_DIFF_REASONS` row in the same task, and every recording it
  writes is named in `scripts/recordings.json` in the same task.
- The project verify is the last task, after the last landing that changes what a recording counts.

## Open questions

<!-- Recorded at research time, 2026-11-25. This intent was approved at define/done without this section, because
the four questions below were derived from the approved goal rather than carried in from the roadmap entry, and the
research gate requires the manifest's assignments to equal this list exactly. The criteria, edges and prohibitions
above are the ones the approval covered and none of them changed. The SYNTHESIS records the same fact. -->

- [RESEARCH] What do the six surfaces repeat, in exact markup?
- [RESEARCH] Which Angular construct can carry one answer block without changing the rendered DOM?
- [RESEARCH] Can a recording of the six surfaces' rendered markup be taken here, and where?
- [RESEARCH] What in this tree would block editing the six component files at all?
