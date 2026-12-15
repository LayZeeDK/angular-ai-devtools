---
id: T002
title: Declare the two harnesses and land the shell harness that drives its rendered output
wave: 2
deps:
  - T001
status: done
agent: build_T002
base: 575fe77e1b56c260b48ace8e3a9a397bf98d5c5b
worktree: null
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-harnesses.ts
  - apps/angular-ai-devtools/src/app/panel-shell.harness.ts
  - apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts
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
  - scripts/panel-harness-declaration.test.mjs
  - scripts/panel-typecheck-scope.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
---

# T002 — Declare the two harnesses and land the shell harness that drives its rendered output

## Context

There is no declaration anywhere of which harnesses exist or what each claims: `HAR-1`…`HAR-4` appear
126 times in this tree and zero times in any product file (INTENT C1), and
`tests/held-out/fixture-harness-predicate.test.mjs:4` says why — "The harness itself does not exist
yet". So the constant this task writes is the first subject SC2 can be a bound on and SC3 can call
"one declaration".

The shape is shipped and this task follows it rather than proposing one:
`apps/angular-ai-devtools/src/app/app.routes.ts:20` declares `PANEL_SURFACES` once, one object literal
is mapped over it, and `scripts/panel-routes.test.mjs:69-125` re-reads that declaration from source and
refuses a surface that is not exactly once in it. The harnesses are chartered under the same ruling
that chartered that pattern: `CHARTER.md:332-333` (A8) excepts "Angular CDK component harnesses …
for the testing feature suite".

The subject of the first harness is the shell, and the ambiguity that pins it is measured
(INTENT C2): `PanelShellComponent` is `apps/angular-ai-devtools/src/app/panel-shell.component.ts:46`,
selector `app-panel-shell`, mounted at `apps/angular-ai-devtools/src/app/app.html:1` above
`<router-outlet>`. Its own template renders one `<section class="panel-shell">` holding
`.panel-shell-confirm`, `.panel-shell-toast`, `.panel-shell-copy` and the one `<app-panel-toast>`
outlet, so the section — not the host element and not the fixture — is the boundary a shell harness
must read from: a harness that read the whole fixture would read the routed surface beside it (E2).

T001 measured that `TestbedHarnessEnvironment.loader(fixture)` resolves inside this application's own
vitest run and recorded what it returned; this harness is loaded through that call, in that project.

## Approach

1. `apps/angular-ai-devtools/src/app/panel-harnesses.ts` declares `PANEL_HARNESSES` once: one row per
   harness, each row naming the harness class, the component it drives, the element the tree ships as
   its mount, and the HAR claim it carries. Two rows — `HAR-1` for the shell and `HAR-2` for the
   answer block — and no third: HAR-3 (ambiguity) and HAR-4 (an action reaching Angular) are M023's by
   its own N1 and N7 and by `plans/angular-ai-devtools-program-backlog.md:259-261`'s division (INTENT C4),
   and a third row makes the declaration a different list than this milestone ships.
2. The row's mount for the shell is `section.panel-shell`, the element the shell's own template
   renders, not `app-panel-shell` and not the fixture root: the shell is mounted beside the router
   outlet, so the section is the boundary that keeps the routed surface out of the harness's reading.
   The row's mount for the answer block is `app-answer`, the element six explainer templates mount.
   Both are the mounts the tree ships; neither is a selector the harness invented.
3. `apps/angular-ai-devtools/src/app/panel-shell.harness.ts` is the shell harness: a
   `ComponentHarness` subclass whose `hostSelector` is the shell's declared mount, with a
   `HarnessPredicate` built by a `static with()` that matches on the row the declaration carries, and
   async methods that drive the surface and read what it rendered — the three controls, the confirm
   answer the shell prints, and the toast message the one outlet drew. Its reading is confined to its
   own host element: nothing it reads comes from the fixture root.
4. `apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts` drives it, and proves SC1's shell
   half by rendering rather than by constructing: it mounts `PanelShellComponent` through `TestBed`
   with the clipboard writer replaced by an answer the test chooses, obtains the harness through
   `TestbedHarnessEnvironment.loader(fixture)`, then clicks the toast control and reads the message the
   outlet drew inside `.panel-shell`; clicks the copy control and reads the toast *after* the awaited
   answer lands (E4 — the shipped spec awaits `tick()` at `panel-shell.component.spec.ts:123` and
   `:137` for exactly this reason, so a synchronous read reads the pre-click state); and asserts that
   content placed beside the component is outside the harness's reading (E2). The spec's own text
   states the limit the INTENT names: no browser instance and no Insurance Portal page is in scope —
   this is the panel's jsdom test project, and a green harness suite is not a browser proof.
5. The spec reads the claim it proves from `PANEL_HARNESSES` and never spells `HAR-1` itself, and it
   asserts that each row's mount is the element the mounted component actually renders, so a row moved
   to a selector the tree does not ship reddens here rather than passing on a selector of its own
   choosing.
6. `scripts/panel-harness-declaration.test.mjs` is the guard SC3 rests on: a `node:test` suite that
   reads the declaration out of `apps/angular-ai-devtools/src/app/panel-harnesses.ts` and asserts it is
   the only copy — exactly one `const PANEL_HARNESSES`, no second array of harness rows in `apps/` or
   `scripts/`, and no spec or script spelling both claim ids as literals of its own — that it carries
   two rows, that each row's harness file exists under `apps/`, and that each row's claim is distinct.
   A declaration carrying no row is refused naming the emptiness rather than walking an empty list.
   The suite states, for each of those refusals, the mutant the next wave applies in memory.
7. Add the two suites' `SUITE_DIFF_REASONS` rows to `scripts/gate-integrity.test.mjs` in this task:
   N7 makes the row the adding task's own, and a suite that differs from the measured head without a
   row is a failed derivation rather than an unexamined one.
8. No dependency is added and no panel product file changes: the harness is test-support code that no
   build target imports, so the panel's initial bundle is not in this task's diff.

## Interface contract

- `apps/angular-ai-devtools/src/app/panel-harnesses.ts` exports `PANEL_HARNESSES`, one constant, one row per harness, each row `{ harness, component, mount, claim }`: `harness` is the exported harness class name, `component` the component it drives, `mount` the element the tree ships for it (`section.panel-shell` for the shell, `app-answer` for the answer block), and `claim` the HAR id it carries (`HAR-1`, `HAR-2`). T002 defines it, T003 and T004 read it, and no task adds a row; every suite that names a claim reads it here rather than spelling it.
- `apps/angular-ai-devtools/src/app/panel-shell.harness.ts` exports `PanelShellHarness`, a `ComponentHarness` subclass whose `hostSelector` is the shell row's `mount`, obtained through `TestbedHarnessEnvironment.loader(fixture).getHarness(PanelShellHarness)`: T002 defines it and T003 points it at `app-answer` in the wrong-surface mutant, so a harness that resolved from a selector of its own finding still names what it claimed.
- `AnswerBlockHarness` is the answer block's harness, a `ComponentHarness` subclass whose `hostSelector` is the answer-block row's `mount`, obtained through `TestbedHarnessEnvironment.loader(fixture).getHarness(AnswerBlockHarness)`: T003 defines it and points it at `section.panel-shell` in the same wrong-surface mutant.

## Intent coverage

- SC1
- SC3

## Acceptance criteria

1. `apps/angular-ai-devtools/src/app/panel-harnesses.ts` declares `PANEL_HARNESSES` once, with exactly two rows carrying `HAR-1` for the shell and `HAR-2` for the answer block, each naming its harness, the component it drives, and the element the tree ships as its mount (`section.panel-shell` and `app-answer`); no `HAR-3` or `HAR-4` appears in it.
2. `apps/angular-ai-devtools/src/app/panel-shell.harness.ts` is a `ComponentHarness` subclass with a `HarnessPredicate` built by a `static with()`, its `hostSelector` is the shell row's declared mount, and every method reads inside its own host element rather than the fixture root.
3. The harness is obtained through `TestbedHarnessEnvironment.loader(fixture)` inside `npx nx run angular-ai-devtools:test` — not constructed, not imported into a Node suite — and the spec's own text states that no browser instance and no Insurance Portal page is in scope.
4. SC1, shell half: `apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts` drives the confirm, toast and copy controls through the harness and reads the answer and the toast message the DOM rendered inside `section.panel-shell`; a control clicked through the harness produces a reading that changes, and the copy control's toast is read after the awaited answer lands, so E4's ordering reddens a synchronous read.
5. SC3, one declaration: `scripts/panel-harness-declaration.test.mjs` reads `PANEL_HARNESSES` out of source and reddens — naming both paths — when the constant appears twice or a second array of harness rows exists in `apps/` or `scripts/`, when a suite spells the two claim ids itself instead of reading them, and when a row's harness file or mount does not exist; E7 and E8 are the mutants the suite names for the duplicate and the emptied list.
6. E2, boundary: the spec mounts `PanelShellComponent` with a sibling node beside it and asserts the harness's reading is confined to `section.panel-shell`, so a harness that read the whole fixture would fail on a panel whose toast outlet drew nothing.
7. Both suites carry their own `SUITE_DIFF_REASONS` row in `scripts/gate-integrity.test.mjs`, each naming the suite and stating what it adds, and neither row replaces or edits an earlier one.
8. No dependency is added, no panel product file changes, and the declaration is the only place in the tree from which either claim id is read in a spec.

## Verify

```bash
npx nx run angular-ai-devtools:test && node --test scripts/panel-harness-declaration.test.mjs && npx prettier --check apps/angular-ai-devtools/src/app/panel-harnesses.ts apps/angular-ai-devtools/src/app/panel-shell.harness.ts apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts scripts/panel-harness-declaration.test.mjs scripts/gate-integrity.test.mjs && npm run check
```

## Log

- pending — sliced by the planner at M073's plan gate
- Landed paths: `apps/angular-ai-devtools/src/app/panel-harnesses.ts`, `apps/angular-ai-devtools/src/app/panel-shell.harness.ts`, `apps/angular-ai-devtools/src/app/panel-shell.harness.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-harness-declaration.test.mjs`, `scripts/panel-typecheck-scope.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs` — each is read from this tree, ready.
