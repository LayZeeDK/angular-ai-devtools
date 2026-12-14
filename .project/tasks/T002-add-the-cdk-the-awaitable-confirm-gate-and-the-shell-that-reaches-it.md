---
id: T002
title: Add the CDK, the awaitable confirm gate and the shell that reaches it
wave: 2
deps:
- T001
status: in-progress
agent: build_T002
base: c270ea2743463d62de84b2496941e8421e20decd
worktree: D:\projects\sandbox\angular-ai-devtools
task_branch: null
files:
  - apps/angular-ai-devtools/project.json
  - apps/angular-ai-devtools/src/app/app.html
  - apps/angular-ai-devtools/src/app/app.spec.ts
  - apps/angular-ai-devtools/src/app/app.ts
  - apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
  - apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts
  - apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts
  - apps/angular-ai-devtools/src/app/panel-confirm.service.ts
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/panel-demo.ts
  - apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts
  - apps/angular-ai-devtools/src/app/panel-shell.component.ts
  - package-lock.json
  - package.json
  - packages/ai-devtools-companion/test/facade.test.mjs
  - research/raw/m067-field-binder.json
  - scripts/after-render-fixture.test.mjs
  - scripts/answer-record-shape.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/docs-correction.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/error-boundary-capture.test.mjs
  - scripts/error-boundary-measure.test.mjs
  - scripts/facade-dev-build.test.mjs
  - scripts/field-binder-record.test.mjs
  - scripts/field-binder.test.mjs
  - scripts/field-state-capture.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/head-record.test.mjs
  - scripts/held-out-nested-run.test.mjs
  - scripts/image-budget.test.mjs
  - scripts/legacy-diagnostic-capture.test.mjs
  - scripts/linked-state-capture.test.mjs
  - scripts/lint-observability.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/navigation-capture.test.mjs
  - scripts/navigation-measure.test.mjs
  - scripts/ng-context-dev-build.test.mjs
  - scripts/npm-test-guard.test.mjs
  - scripts/nx-config-policy.test.mjs
  - scripts/onpush-metadata-capture.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/panel-bundle-budget.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/panel-routes.test.mjs
  - scripts/panel-styles.test.mjs
  - scripts/panel-typecheck-scope.test.mjs
  - scripts/performance-capture.test.mjs
  - scripts/performance-measure.test.mjs
  - scripts/recording-consistency.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/render-phase-capture.test.mjs
  - scripts/render-phase-measure.test.mjs
  - scripts/resource-graph-capture.test.mjs
  - scripts/router-config-capture.test.mjs
  - scripts/router-diagnostic-capture.test.mjs
  - scripts/sanitizer-bypass.test.mjs
  - scripts/sidecar-deps-bridge.test.mjs
  - scripts/stability-measure.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - tests/held-out/fixture-rebuild-idempotent.test.mjs
---

# T002 — Add the CDK, the awaitable confirm gate and the shell that reaches it

## Context

`package.json` carries `@angular/core ~22.1.0` and no @angular/cdk, so the dialog this
milestone's gate is specified to use cannot be imported at this head (INTENT C3). The addition
is pinned to the minor already installed, and it is the only one: no @angular/material enters
this milestone, because a control library is a second design system beside the panel's own.

The bytes the addition costs are already measured against a pin.
`scripts/panel-bundle-budget.test.mjs` holds `PRE_MILESTONE_INITIAL_KB` at 535.44 kB and
`MILESTONE_BUDGET_MOVE` at M070's declared 3.66 kB, so the ceiling is 539.10 kB, and the
`build-extension` budget itself must stay at `520kb` warning and `1mb` error. A dependency that
costs bytes moves the declared move; raising the budget is the widening the milestone's
constraints forbid. The panel's one bootstrap stylesheet is listed in
`apps/angular-ai-devtools/project.json` — `apps/angular-ai-devtools/src/styles.css` — and that
`styles` list is what carries an external sheet into the panel, which is why the CDK's overlay
sheet joins the build list and `styles.css` stays byte-identical: it is the sheet
`research/raw/m069-token-baseline.json` records.

A control cannot be added to the route table or the demo component:
`scripts/panel-routes.test.mjs`, `apps/angular-ai-devtools/src/app/app.spec.ts` and
`scripts/after-render-fixture.test.mjs` each enumerate the panel's routes, and every cited line
of `apps/angular-ai-devtools/src/app/app.routes.ts` and
`apps/angular-ai-devtools/src/app/panel-demo.ts` is pinned to its number by the m047 to m055
records. `apps/angular-ai-devtools/src/app/app.html` is cited by no record and carries one line,
so the shell mounts there and the panel gains its control on every route it already answers.

Adding the dependency moves a record about something else entirely: four field rows of
`research/raw/m067-field-binder.json` state how many packages `package.json` declares and how
many of them are a control library, and `scripts/field-binder-record.test.mjs` re-derives that
count on its armed run. So this task re-derives that record at its own head rather than leaving
it for the final verify.

T001's measurement states the panel's current initial total and the headroom under that ceiling;
this task's declared budget move is that headroom's number.

## Approach

1. `@angular/cdk` goes into `dependencies` at `~22.1.0` and `package-lock.json` follows it. Nothing
   else is added, and no version is floated past the Angular minor this workspace already pins.
2. The confirm gate is one root-provided service,
   `apps/angular-ai-devtools/src/app/panel-confirm.service.ts`, whose `confirm(request)` opens the
   CDK dialog with `apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts` as its
   body and resolves `true` on the accept answer and `false` on the dismiss answer. The dismissal
   is an answer: Escape, the backdrop and the dialog's close control all reach the same
   `afterClosed()` value, and `false` is that value. There is no `setTimeout`, no default and no
   path that settles without an answer — a gate that resolves on its own is a constant with a
   delay, and the caller could not tell a dismissal from a decision not taken.
3. The request shape carries only what the dialog renders: a title, a body sentence and the two
   answer labels. Nothing in it is a callback, so no answer can be taken twice.
4. `apps/angular-ai-devtools/src/app/panel-shell.component.ts` is the one component the panel's
   routes reach the services through. Standalone, selector `app-panel-shell`, mounted once from
   `apps/angular-ai-devtools/src/app/app.html` beside the router outlet and imported by
   `apps/angular-ai-devtools/src/app/app.ts`. It renders one confirm control in this task; the
   next wave adds three more beside it.
5. The CDK sheet joins the `styles` list of the `build-extension` target in
   `apps/angular-ai-devtools/project.json`, ahead of the token sheet, so a dialog rendered inside
   the panel is styled rather than transparent. The token sheet styles.css is not edited.
6. The budget declaration: extend `MILESTONE_BUDGET_MOVE` in
   `scripts/panel-bundle-budget.test.mjs` with M072's measured cost, keep the cumulative reason
   stating each milestone's share and the measured byte figure, and leave
   `EXPECTED_INITIAL_BUDGET` at `520kb` warning and `1mb` error. A move whose reason does not
   name its milestone and its bytes is the widening N5 of the budget suite's own header
   forbids.
7. `scripts/panel-confirm-gate.test.mjs` holds the source-level facts a driving spec cannot read
   cheaply: the dependency and its range, the sheet in the build's list, the shell as the one
   mount, the service's two-branch mapping with no timer, and a mutant that rewrites the mapping
   to resolve one constant for both branches and asserts the mapping assertion reddens naming the
   branch it collapsed. Mutants are applied to an in-memory copy of the source, never to the tree.
8. `apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts` drives both answers for real
   through `npx nx run angular-ai-devtools:test`: it opens the gate, accepts, asserts `true`; opens
   it again, dismisses with Escape, asserts `false`, and asserts nothing is left pending.
9. Then re-derive `research/raw/m067-field-binder.json` with its own armed run of
   `scripts/field-binder-record.test.mjs`, re-run it unarmed, and re-run it armed a second time to
   prove the capture is a fixed point rather than a snapshot.

## Interface contract

- `apps/angular-ai-devtools/src/app/panel-shell.component.ts` exports `PanelShellComponent`, standalone, selector `app-panel-shell`, with no inputs and no outputs: T002 creates it with the confirm control and T003 adds the toast, tooltip and clipboard controls beside that one.
- Each control reaches its service through a root provider and through nothing else: `PanelConfirmService.confirm(request)`, `PanelToastService.show(message)`, `PanelClipboardService.copy(text)` and the `PanelTooltipDirective` attribute are the only entry points a surface uses.

## Intent coverage

- SC1

## Acceptance criteria

1. `@angular/cdk` is the only package added, at `~22.1.0`, in both `package.json` and `package-lock.json`; no `@angular/material`, no second control library and no other version range appears in either diff.
2. `confirm(request)` resolves `true` on the accept answer and `false` on the dismiss answer, and the service carries no timer, no default and no path that settles without an answer: the mapping is the dialog's own close value in both directions.
3. The CDK's overlay stylesheet is carried by the panel's build list in `apps/angular-ai-devtools/project.json`, the token sheet styles.css is byte-identical to its state at this task's base, and `scripts/panel-bundle-budget.test.mjs` declares M072's measured cost in `MILESTONE_BUDGET_MOVE` with its bytes in the reason while `EXPECTED_INITIAL_BUDGET` stays at `520kb` and `1mb`.
4. SC1, both answers driven: `apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts` opens the gate, accepts and asserts `true`, opens it again, dismisses with Escape and asserts `false` with nothing pending — and a mutant that resolves one constant for both branches reddens naming the branch it collapsed, so the spec cannot pass against a constant.
5. `apps/angular-ai-devtools/src/app/panel-shell.component.ts` is the one component that reaches the gate, mounted once from `apps/angular-ai-devtools/src/app/app.html` and imported once by `apps/angular-ai-devtools/src/app/app.ts`; no route is added and `scripts/panel-routes.test.mjs`, `apps/angular-ai-devtools/src/app/app.spec.ts` and `scripts/after-render-fixture.test.mjs` are green without an edit.
6. `research/raw/m067-field-binder.json` is re-derived at this head by `M067_CAPTURE=1 node --test scripts/field-binder-record.test.mjs` after the dependency lands, its default run is green, and a second armed run moves no byte.
7. `npm run check` and `npx nx run angular-ai-devtools:test` are green at this head, with the panel's initial total inside the declared ceiling.

## Verify

```bash
node --test scripts/panel-confirm-gate.test.mjs scripts/field-binder-record.test.mjs && npx prettier --check apps/angular-ai-devtools/src/app/app.html apps/angular-ai-devtools/src/app/app.ts apps/angular-ai-devtools/src/app/panel-confirm.service.ts apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts apps/angular-ai-devtools/src/app/panel-shell.component.ts apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts scripts/panel-confirm-gate.test.mjs scripts/panel-bundle-budget.test.mjs && npx nx run angular-ai-devtools:test && npm run check
```

## Log

- pending — sliced by the planner at M072's plan gate
- F1 fixed at the spec's driving, never the timeout: CDK 22's overlay keyboard dispatcher subscribes to keydown on body (`renderer.listen('body','keydown')`) and `DialogRef` compares the legacy `keyCode` against Escape, so the old dispatch on `document` carrying `key` alone never reached the dialog. Both factors were isolated on the tree: `document` + keyCode 27 stayed pending, `body` + key alone stayed pending, and `.cdk-dialog-container` + keyCode 27 settled false with the container gone; `panel-confirm.service.spec.ts` now carries the two edges PLAN.md names — `resolves true when the dialog is accepted and false when it is dismissed` (accept control, then the dismiss control) and `dismissal arrives as an answer: Escape settles the gate false and nothing is left pending` (Escape dispatched on the focused container with `keyCode` 27, asserted to carry it, then a fresh gate opened and answered to prove nothing is pending). F2 is the re-derived record, not the code: `research/raw/m067-field-binder.json` moved `expected.reason` in all four rows from "package.json declares 30 packages of which 0 is @angular/material or @angular/cdk" to "declares 31 packages of which 1 is @angular/material or @angular/cdk", and `FACTS['field-binder'].observed.expected.reason` in `apps/angular-ai-devtools/src/app/panel-demo.ts` (line 1332, same line and layout, no line added) now carries the re-derived sentence, so the pin in `panel-demo.spec.ts` is unrelaxed. files: gains `apps/angular-ai-devtools/src/app/panel-demo.ts` and `scripts/navigation-capture.test.mjs` (the latter from `lars-gsd plan-files`, which flags it as a suite reading the declared package.json); `apps/angular-ai-devtools/src/app/panel-demo.spec.ts` was already declared. `scripts/panel-confirm-gate.test.mjs` arrived empty (0 bytes, 0 tests) and now holds the five source facts AC2/AC7 name — the dependency and its range in both manifests, the overlay sheet ahead of the token sheet in build-extension's styles, the shell as the one mount, the two-branch mapping with no timer and no default, and the constant-mapping mutant that reddens naming the branch it collapsed (true collapses the dismiss branch, false the accept branch). Verify at this head: `node --test scripts/panel-confirm-gate.test.mjs scripts/field-binder-record.test.mjs` 21 pass, `npx prettier --check` clean on the nine files, `npx nx run angular-ai-devtools:test` 433 passed (0 failed), `npm run check` exit 0 — ready
- Landed paths: `apps/angular-ai-devtools/project.json`, `apps/angular-ai-devtools/src/app/app.html`, `apps/angular-ai-devtools/src/app/app.spec.ts`, `apps/angular-ai-devtools/src/app/app.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `apps/angular-ai-devtools/src/app/panel-confirm-dialog.component.ts`, `apps/angular-ai-devtools/src/app/panel-confirm.service.spec.ts`, `apps/angular-ai-devtools/src/app/panel-confirm.service.ts`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/panel-demo.ts`, `apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts`, `apps/angular-ai-devtools/src/app/panel-shell.component.ts`, `package-lock.json`, `package.json`, `packages/ai-devtools-companion/test/facade.test.mjs`, `research/raw/m067-field-binder.json`, `scripts/after-render-fixture.test.mjs`, `scripts/answer-record-shape.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/docs-correction.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/error-boundary-capture.test.mjs`, `scripts/error-boundary-measure.test.mjs`, `scripts/facade-dev-build.test.mjs`, `scripts/field-binder-record.test.mjs`, `scripts/field-binder.test.mjs`, `scripts/field-state-capture.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/held-out-nested-run.test.mjs`, `scripts/image-budget.test.mjs`, `scripts/legacy-diagnostic-capture.test.mjs`, `scripts/linked-state-capture.test.mjs`, `scripts/lint-observability.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/navigation-capture.test.mjs`, `scripts/navigation-measure.test.mjs`, `scripts/ng-context-dev-build.test.mjs`, `scripts/npm-test-guard.test.mjs`, `scripts/nx-config-policy.test.mjs`, `scripts/onpush-metadata-capture.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/panel-bundle-budget.test.mjs`, `scripts/panel-confirm-gate.test.mjs`, `scripts/panel-routes.test.mjs`, `scripts/panel-styles.test.mjs`, `scripts/panel-typecheck-scope.test.mjs`, `scripts/performance-capture.test.mjs`, `scripts/performance-measure.test.mjs`, `scripts/recording-consistency.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/render-phase-capture.test.mjs`, `scripts/render-phase-measure.test.mjs`, `scripts/resource-graph-capture.test.mjs`, `scripts/router-config-capture.test.mjs`, `scripts/router-diagnostic-capture.test.mjs`, `scripts/sanitizer-bypass.test.mjs`, `scripts/sidecar-deps-bridge.test.mjs`, `scripts/stability-measure.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `tests/held-out/fixture-rebuild-idempotent.test.mjs` — each is read from this tree, ready.
