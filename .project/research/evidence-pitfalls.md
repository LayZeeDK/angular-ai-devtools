# Dimension: Pitfalls — the held-out pin on four of the six surfaces

Measured at head `bbf9059` on branch `gsd-path/M070`. Every claim below was read in the tree, not recalled.

## P1 — Four of the six component files are byte-pinned by a held-out guard

`tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` holds a `PINS` map of SHA-256 digests for four files:

- `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`
- `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts`
- `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts`
- `apps/angular-ai-devtools/src/app/error-explainer.component.ts`

`checkPins()` at `:90-103` reads each file, hashes it and asserts equality, so **any edit to any of those four — down to a
single byte — fails this suite**.

The two files the pin does not cover are `interop.component.ts` and `stale-view.component.ts`.

## P2 — The pin's own stated purpose is narrower than "these files must never change"

The suite's header says the pins "are prohibition N2's anti-tamper guard: they prove nobody edited an explainer's source
**to suit the fixture**" and that the pins "prove nothing about an answer" (`:1-5`). The behavioural cases beside them
(`:7-13`) reach each explainer through the panel's own route table, ask one pinned question about the fixture's recorded
state, and assert the answer.

So the guard's subject is one specific failure mode: making the fixture's behavioural cases pass by bending an explainer.
It is not a statement that the four files are frozen for all time.

## P3 — Every candidate mechanism edits the pinned files, so there is no path that leaves them alone

`evidence-shell-pattern.md` evaluates three mechanisms and all three change those four files:

- a shared component replacing each local paragraph — edits `n1`, `n2`, `n3`, `error-explainer`;
- a shared directive — same four files, and this tree has zero `@Directive` (`evidence-shell-pattern.md`, `@Directive`
  count 0);
- a shared TS constant or template function interpolated at each site — same four files.

There is also no fourth option: the milestone's subject **is** those files, so a "no edit" reading of the pin makes the
milestone impossible rather than safe.

## P4 — What re-baselining costs, and what replaces it

Re-baselining the four digests is a declared change, in the same class as the bundle-budget move M069 declared: a number
that may move only when a milestone says so and a test proves the saying. What makes it honest here:

1. The record taken in this milestone's first task captures each surface's rendered answer markup **before** any surface
   moves, so "the rendered output is unchanged" is measured rather than asserted.
2. Every behavioural case in the held-out suite stays untouched: the pinned question text and the asserted answer are not
   edited, because templates are not what those cases read.
3. The re-baseline is a task in its own right with the four old and new digests printed, so a reviewer reads exactly what
   moved.
4. A mutant proves the behavioural cases still redden after the re-baseline, so the guard's remaining half is shown alive
   rather than assumed.

## P5 — The second pitfall: the answer block is behind `@if`

`evidence-recording-harness.md` records it and it is verified here by reading `n1-update-cause.component.ts:53-66`: every
answer paragraph sits inside an `@if`, so a freshly created fixture renders **no** `data-testid="ai-answer"` node at all.
A recording that merely mounts the six would record six absences. Each surface must have `explain()` driven with
`ExtensionPromptService` substituted before there is markup to record.

## P6 — The third pitfall: nothing in this repository has taken this recording before

Stated as unverified in two places and repeated here so the plan cannot treat it as settled:

- no spec in `apps/angular-ai-devtools/src` reads `fixture.nativeElement.innerHTML`, though both ingredients exist
  separately (`page-picker.component.spec.ts:114`, `role-name.spec.ts:517`);
- every record writer in this repository today is a node:test suite, and no vitest spec writes a file.

Both are proved by the recording task's own first assertion, before any record is claimed as evidence.
