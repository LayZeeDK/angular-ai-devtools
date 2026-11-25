# SYNTHESIS — gsd-path/M070 (decide)

The roadmap entry lists no open questions and the owner took no decision in this phase, so this record carries what the
research settled and the direction the plan must take. It is not the milestone's ship-time synthesis.

## Settled

- **The shell cannot be a component here.** Six surfaces × one answer block looks like a component, but
  `detail-shell-pattern.md` measures the alternative that changes zero bytes: `error-explainer.component.ts:21` already
  interpolates an imported TS constant into an element that keeps its literal `class` and `data-testid`. A standalone
  component would add a host element at all nine answer sites and break the `.ai-answer` rules that live in the parents'
  own `styles:` (`n1:152-160`, `n2:220-229`), and this tree has never used `<ng-content>`, `ngTemplateOutlet` or a
  `@Directive`.
- **`n1` is not one surface.** It renders two answer blocks (`n1:58-66`, `n1:92-94`) and two explain affordances
  (`n1:45-49` with `data-testid="explain"`, `n1:84-88` with `data-testid="ai-explain"`). The other five carry one of
  each. A shell that renders one answer per surface would drop `n1`'s second and nothing would notice, so the record has
  to capture both.
- **Nothing is shared today.** Zero `@Directive`, zero `@Pipe`, zero projection; the only imports reaching two or more
  surfaces are services. This milestone introduces the first shared rendering artefact in the app.
- **The recording belongs in the app's vitest project, not beside the existing records.** `package.json:15` globs only
  `scripts/`, `extension/` and `src/`, and chains `npm run test:app` (`:15`), which is
  `npx nx run angular-ai-devtools:test` with `**/*.spec.ts` (`project.json:126-136`). The node:test suites cannot mount
  an Angular component at all.
- **The answer block is behind `@if` everywhere**, so a recording of a pristine fixture captures six absences. Each
  surface's `explain()` must be driven with `ExtensionPromptService` substituted before any markup exists.

## Decisions

- **The shell is a shared TS constant or template function**, not a component and not a directive. Chosen for the one
  property SC2 requires — byte-identical rendered output — and for the tree's existing precedent rather than for idiom.
- **The four held-out pins are re-baselined, deliberately, in their own task.** `tests/held-out/fixture-explainers-unchanged.test.mjs:79-88`
  pins four of the six component files by SHA-256; every candidate mechanism edits those four, so there is no path that
  leaves them alone. The suite's own header (`:1-13`) says the pins "prove nobody edited an explainer's source to suit
  the fixture" and that they "prove nothing about an answer" — so the re-baseline defeats one named failure mode, keeps
  every behavioural case untouched, and is paid for by the record this milestone takes. It is declared, printed and
  reviewed rather than slipped in.
- **The record is taken before the first surface moves**, and it is the milestone's first task, because a milestone that
  moves six surfaces and then records them proves nothing about what they rendered before.
- **An answer that is null renders nothing at all.** E1 keeps the shell rendering an absence rather than an empty
  paragraph, because the four existing shapes all render nothing in that state.

## For the planner

- **Order matters and is not negotiable.** The record comes first, the constant second, the six surfaces third, the pins
  fourth, the recordings and project verify last. A milestone that moves six surfaces before recording them proves
  nothing about what they rendered before, and the pins cannot be re-based before the surfaces move because there is
  nothing to re-base them to.
- **The record is a nine-site record, not a six-surface one.** `n1` contributes two sites; the other five contribute one
  each. A task that records six rows has lost one and its own assertion will not say so.
- **Every task that touches a component must declare the suites that pin it**, including the three component specs, the
  panel-drive suite and the held-out pin file. The census row for the new suites belongs to the task that re-derives the
  recordings, not to the task that adds a suite, because `scripts/gate-integrity.test.mjs` is itself pinned by five
  suites and adding it earlier drags them into a task that would otherwise not touch them.
- **The verify of a task that changes only app sources has to use `npx nx run angular-ai-devtools:test`.** `npm run
  test:app` is read by `plan-lint` as the project verify and pulls the claims record into that task's contract.
- **No task may keep a local copy "for now".** N4 is the prohibition that makes the one-definition test meaningful, and
  the mutant that copies one paragraph back is the only thing that proves it.

## User rulings

- none — this phase took no decision that belongs to the owner. The one call that could have been: re-baselining the four
  held-out pins, which the standing milestone grant covers and which the evidence supports, so it is recorded above as a
  decision with its cost rather than deferred.

## Still unknown

- Whether a vitest spec in this project can write a file at all: no spec here does, so T001 proves it with a one-file
  write before any record is claimed.
- Whether `fixture.nativeElement.innerHTML` returns the rendered markup for these components: both ingredients exist
  separately but no spec performs that exact read, so T001 asserts it first.
- What `n1`'s two sites look like when both answers are non-empty at once. The research measured the markup of each site
  but never drove both in one fixture; T001 records both, and if only one can be non-empty at a time the record states
  that rather than inventing a state.

## Recorded honestly, because the boundary is real

- **The intent gained its `## Open questions` section after approval.** It was approved at define/done without one, and
  the research gate requires the manifest's assigned questions to equal that list exactly. The four questions were
  derived from the approved goal and dispatched before the section existed; the criteria, edges and prohibitions the
  approval covered are unchanged. The intent states the same fact inline.
- **Two harness facts were unproved when research closed**: reading `fixture.nativeElement.innerHTML` and writing a file
  from a vitest spec. Both are the recording task's first two assertions, before any record is claimed as evidence.
- **The route sent this milestone to research although its entry lists no open questions.** Observed, not explained: the
  intent carried no open-questions section at the time, and the phase ran with real questions rather than being skipped.
