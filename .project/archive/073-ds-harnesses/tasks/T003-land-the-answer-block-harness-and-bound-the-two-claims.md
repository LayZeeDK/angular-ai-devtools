---
id: T003
title: Land the answer-block harness and bound the two claims
wave: 3
deps:
  - T002
status: done
agent: build_T003
base: c59ce4f0c04c80abca9dacb82ac3abb68da20584
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/answer-block.harness.ts
  - apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts
  - scripts/copy-check.test.mjs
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
  - scripts/m072-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-harness-claims.test.mjs
  - scripts/panel-typecheck-scope.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T003 — Land the answer-block harness and bound the two claims

## Context

The second subject is the answer block, and M070's usage of the word "shell" is why it is a second
subject rather than the same one twice (INTENT C2): `.project/archive/070-ds-explainer-shell/MANIFEST.md:13-16`
records M070's shell criteria against `apps/angular-ai-devtools/src/app/answer-block.component.ts`, whose
selector is `app-answer` and which six explainer templates mount. Its template renders
`@if (value()) { <p [class]="className()" data-testid="ai-answer">{{ value() }}</p> }`, so an empty
answer renders nothing at all — not an empty paragraph — which is the absence SC1's E3 asks a harness to
report as a named absence rather than as an empty match.

The claim this task must bound is the one M023 owns. `HAR-2` is "a predicate case" and `HAR-3` is "an
ambiguity case with two matching hosts", one attribute apart in M023's fixture
(`tests/held-out/fixture-harness-predicate.test.mjs:1-8` is HAR-2's own suite). M023's N1 forbids making
the ambiguity case resolvable and its N7 forbids observing an action by reading component state
(INTENT C4); `plans/angular-ai-devtools-program-backlog.md:259-261` states the division — "DS-7
panel-harnesses claims HAR-1 and HAR-2 only; HAR-3 (ambiguity) and HAR-4 (action reached Angular) stay
with M023". So SC2 is not a description of this milestone's declaration; it is the bound on it, and the
bound has to be a guard that reads both sides: the declaration T002 landed, and every import of the
CDK harness entry point under `apps/`.

There is no import of the CDK harness entry point under `apps/` at this head — `grep -rn
'cdk/testing' apps/ src/ extension/` returns no match — so the guard's first job is to read that
absence and keep it true while the milestone's own two harnesses arrive.

## Approach

1. `apps/angular-ai-devtools/src/app/answer-block.harness.ts` is the answer-block harness: a
   `ComponentHarness` subclass whose `hostSelector` is the answer-block row's declared mount
   (`app-answer`), with a `HarnessPredicate` built by a `static with()` that matches on the attributes
   the block renders, and methods that drive an answer into the mounted component and read the paragraph
   it rendered — the paragraph's presence, its text, and the class the site passed. The write is an
   interaction through the host the spec mounts, never a reach into the component's own state, because a
   harness that read state is indistinguishable from one whose drive never landed (M023's N7). The
   predicate's no-match is a **named** report — the selector it matched on and the number of elements
   it examined — never an empty match list returned as if it were an answer: that is HAR-2's shape, and
   it is the one M023's held-out suite could only supply its own subject for.
2. `apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts` drives it inside
   `npx nx run angular-ai-devtools:test`: it mounts a host component that carries `<app-answer>` with
   its two inputs written as a site writes them, obtains `AnswerBlockHarness` through
   `TestbedHarnessEnvironment.loader(fixture)`, drives an answer through the harness and reads the
   rendered paragraph.
   E3 is its empty case: an answer set to `''` is reported as a named absence — no paragraph, no
   `data-testid="ai-answer"` node, no empty element — and the same harness reports the paragraph again
   when an answer returns. The spec reads its claim from `PANEL_HARNESSES` and spells no claim id.
3. `scripts/panel-harness-claims.test.mjs` is the SC2 guard, and it reads both sides on every run:
   - Side one, the declaration: read `PANEL_HARNESSES` out of
     `apps/angular-ai-devtools/src/app/panel-harnesses.ts`. It must carry exactly the claims `HAR-1` and
     `HAR-2` — a `HAR-3` or `HAR-4` claim reddens naming the claim and the harness row that made it
     (E5's first half, and E6's adjacency: relabelling the ambiguity case as this declaration's
     no-match claim reddens naming the claim, not a count).
   - Side two, the imports: enumerate every file under `apps/` and read every import of the CDK harness
     entry point or of its `testing/testbed` sibling. Each imported symbol must be named by a row of the
     declaration — a harness file under `apps/` that no row declares reddens naming the file (E5's
     second half). A file that imports the family for a claim the declaration does not carry is the
     same refusal, named by the claim.
   - The absent result is stated as a reading, not as an assurance: the suite asserts that the search
     space is the one declaration plus the enumerated imports, prints what it examined, and refuses a
     search space of zero files (an empty `apps/` tree would otherwise pass vacuously).
   - The guard comes with the two mutants both halves name, applied to in-memory copies of the sources
     and never to the tree: one adds a `HAR-3` claim to the declaration and asserts the refusal names
     the claim and its row; the other adds a harness file under `apps/` that no row declares and
     asserts the refusal names the file.
4. **E1, the wrong-surface mutant.** In `apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts`,
   add the mutant SC1 exists for: with both harnesses loadable from one fixture, point
   `PanelShellHarness` at `app-answer` and `AnswerBlockHarness` at `section.panel-shell` through
   subclasses that override only `hostSelector` on an in-memory copy of the declaration's rows — never
   by editing the declaration or the tree — and assert each failure names three things: the harness, the
   surface it was pointed at, and the surface it claims. A harness that resolves its subject from a
   selector of its own choosing still finds *a* component and still passes, which is why the mutant
   rather than the green case is the proof.
5. Add the two suites' `SUITE_DIFF_REASONS` rows to `scripts/gate-integrity.test.mjs` in this task,
   naming each suite and what it adds — N7's rule, and a differing suite without a row is a failed
   derivation rather than an unexamined one.
6. No dependency is added, no CDK version range is touched (`~22.1.0` stays exactly), and no panel
   product file changes: both files this task lands are test-support code the build never imports.

## Interface contract

- `apps/angular-ai-devtools/src/app/panel-harnesses.ts` exports `PANEL_HARNESSES`, one constant, one row per harness, each row `{ harness, component, mount, claim }`: `harness` is the exported harness class name, `component` the component it drives, `mount` the element the tree ships for it (`section.panel-shell` for the shell, `app-answer` for the answer block), and `claim` the HAR id it carries (`HAR-1`, `HAR-2`). T002 defines it, T003 and T004 read it, and no task adds a row; every suite that names a claim reads it here rather than spelling it.
- `apps/angular-ai-devtools/src/app/panel-shell.harness.ts` exports `PanelShellHarness`, a `ComponentHarness` subclass whose `hostSelector` is the shell row's `mount`, obtained through `TestbedHarnessEnvironment.loader(fixture).getHarness(PanelShellHarness)`: T002 defines it and T003 points it at `app-answer` in the wrong-surface mutant, so a harness that resolved from a selector of its own finding still names what it claimed.
- `AnswerBlockHarness` is the answer block's harness, a `ComponentHarness` subclass whose `hostSelector` is the answer-block row's `mount`, obtained through `TestbedHarnessEnvironment.loader(fixture).getHarness(AnswerBlockHarness)`: T003 defines it and points it at `section.panel-shell` in the same wrong-surface mutant.

## Intent coverage

- SC1
- SC2

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/answer-block.harness.ts` is a `ComponentHarness` subclass with a `HarnessPredicate` built by a `static with()`, its `hostSelector` is the answer-block row's declared mount (`app-answer`), and its no-match report names the predicate's selector and the elements it examined rather than returning an empty list.
2. The harness is obtained through `TestbedHarnessEnvironment.loader(fixture)` inside `npx nx run angular-ai-devtools:test`, and both its file and the spec read the claim they carry from `PANEL_HARNESSES` rather than spelling it.
3. SC1, answer-block half: `apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts` drives an answer into a mounted `app-answer` through the host the spec mounts and reads the paragraph the DOM rendered — its text and the class the site passed — and E3's empty case reports the absence as a named absence (no paragraph, not an empty one) and reports the paragraph again when an answer returns.
4. The Angular CDK stays at `~22.1.0` in `package.json` and `package-lock.json`, no dependency is added, and no file outside this task's `files:` changes: a harness is test-support code and the panel's build must not gain it.
5. SC2, bounded three ways: `scripts/panel-harness-claims.test.mjs` reads the one declaration together with every import of the CDK harness entry point under `apps/`, refuses a `HAR-3` or `HAR-4` claim naming the claim and the harness that made it (E5 first half, E6), refuses a harness file under `apps/` that no row declares naming that file (E5 second half), prints what its search space examined, and refuses a search space of zero files — and its absent result is a declaration naming two harnesses and two claims with no `apps/` import that no row names.
6. Both mutants the guard names are applied to in-memory copies of the sources, never to the tree: the added `HAR-3` claim reddens on the claim and its row, and the added undeclared harness reddens on the file.
7. Both suites carry their own `SUITE_DIFF_REASONS` row in `scripts/gate-integrity.test.mjs`, each naming the suite and stating what it adds, and neither row replaces or edits an earlier one.
8. SC1, E1: a mutant that points the shell harness at `app-answer` and the answer-block harness at `section.panel-shell` reddens naming the harness, the surface it was pointed at and the surface it claims — applied to in-memory copies of the declared rows, never by editing the declaration or the tree.

## Verify

```bash
npx nx run angular-ai-devtools:test && node --test scripts/panel-harness-claims.test.mjs && npx prettier --check apps/angular-ai-devtools/src/app/answer-block.harness.ts apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts scripts/panel-harness-claims.test.mjs scripts/gate-integrity.test.mjs && npm run check
```

## Log

- pending — sliced by the planner at M073's plan gate
- Landed paths: `apps/angular-ai-devtools/src/app/answer-block.harness.ts`, `apps/angular-ai-devtools/src/app/answer-block.harness.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-harness-claims.test.mjs`, `scripts/panel-typecheck-scope.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
