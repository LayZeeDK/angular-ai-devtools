---
id: T003
title: Give the panel one toast, one tooltip and one clipboard, and guard the page protocol
wave: 3
deps:
- T002
status: in-progress
agent: build_T003
base: f2b10b3da02a70af794f8f93354e61e51e6391e3
worktree: D:\projects\sandbox\angular-ai-devtools
task_branch: null
files:
  - apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts
  - apps/angular-ai-devtools/src/app/panel-clipboard.service.ts
  - apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts
  - apps/angular-ai-devtools/src/app/panel-shell.component.ts
  - apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts
  - apps/angular-ai-devtools/src/app/panel-toast.service.ts
  - apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts
  - apps/angular-ai-devtools/src/app/panel-tooltip.ts
  - scripts/panel-bundle-budget.test.mjs
  - scripts/panel-confirm-gate.test.mjs
  - scripts/panel-services-guard.test.mjs
---

# T003 — Give the panel one toast, one tooltip and one clipboard, and guard the page protocol

## Context

Nothing exists to unify: no toast and no tooltip definition is anywhere in the tree, and
`extension/copy-to-agent.js:28-30` says in the module itself that it is not a clipboard writer —
no `document`, no `navigator.clipboard`, no `execCommand`. So each service this task ships is the
first definition of its own behaviour, and the criterion is prevention: the failure it exists to
stop is a second one appearing beside it, which in this panel would look like a per-surface
inline banner or a second tooltip attribute.

`window.confirm`, `window.alert` and a bare `confirm(` appear zero times under `apps/` and
`extension/` outside specs today, and that zero is worth nothing on its own — it is evidence of
nothing on the day the first one is added. So SC2 is not an assertion about this head; it is a
guard that reddens when a page protocol call is added, naming the file and the line, and whose
own exemption list is empty because an exemption is how a guard stops being a guard.

`apps/angular-ai-devtools/src/app/panel-shell.component.ts` is where a surface reaches a
service: T002 created it with the confirm control, mounted it once from
`apps/angular-ai-devtools/src/app/app.html`, and it renders on every route the panel already
answers. This task adds the three controls beside that one; it adds no route and moves no line of
the route table or the demo component, whose cited lines are pinned by records.

`navigator.clipboard` is absent outside a secure context, and a service that reports success it
did not observe tells the one lie this surface could tell. The unavailable case is therefore an
answer, `cannot-tell`, with its reason beside it.

## Approach

- One definition each, and the definition is the service: `apps/angular-ai-devtools/src/app/panel-toast.service.ts`
  holds the only toast state, the only render of it and the only dismissal;
  `apps/angular-ai-devtools/src/app/panel-tooltip.ts` is the only tooltip, a directive the shell's
  controls carry; `apps/angular-ai-devtools/src/app/panel-clipboard.service.ts` is the only
  clipboard write. No component in this task renders a banner, a title attribute used as a
  tooltip, or a copy of its own.
- The toast is a signal the shell renders from: one message at a time, replaced by the next, with
  its own dismissal and no timer the surface did not ask for. `PanelToastService.show(message)` is
  the only entry point, and the test asserts a second call replaces rather than stacks, so a
  surface cannot accumulate a queue the panel never asked for.
- The clipboard writes through `navigator.clipboard` only. No `execCommand` fallback: a
  deprecated path that succeeds differently is a second implementation, and the milestone's
  constraints name it out. When `navigator.clipboard` is absent, `copy(text)` resolves
  `cannot-tell` with a reason word, never `copied` and never a throw — the answer is the reading,
  and the reading is that the write could not be observed.
- The page-protocol guard walks every `.ts` and `.js` file under the panel's application tree and
  the extension tree, skips the spec and test shapes the build already excludes, and reports the
  file and the line of any page protocol call it finds. It takes its mutation the way this
  repository's guards do: apply the mutant to an in-memory copy of one file, run the same scan,
  assert it reddens naming the file and the line the mutant wrote, and assert the mutant changed
  the text it mutates so a no-op cannot pass for a proof. A second mutant adds an exemption to
  the guard's own exemption list — which is empty — and must redden, so the guard cannot be
  widened by the change that widens it.
- The uniqueness guard reads the panel's application tree for a second definition of any of the
  four behaviours by the shapes each one cannot be written without — a second toast state, a
  second tooltip attribute, a second clipboard write — and its mutant copies one definition into
  another file and asserts the failure names both, the original and the copy, each by file and
  line. A message that names only one of the two is a message that does not tell a reader where to
  delete.
- `scripts/panel-confirm-gate.test.mjs` is declared because it pins the shell this task extends:
  it names `apps/angular-ai-devtools/src/app/panel-shell.component.ts` as a literal, so the
  change moves what it asserts and it is read here rather than discovered at the final verify.
- The specs drive the rendered controls through the app's unit-test target, and the node suite
  holds the source-level facts a rendered test cannot read cheaply. Neither substitutes for the
  other: a spec that only reads a source file proves nothing renders, and a source guard cannot
  prove a dismissal reached the service.

## Interface contract

- `apps/angular-ai-devtools/src/app/panel-shell.component.ts` exports `PanelShellComponent`, standalone, selector `app-panel-shell`, with no inputs and no outputs: T002 creates it with the confirm control and T003 adds the toast, tooltip and clipboard controls beside that one.
- Each control reaches its service through a root provider and through nothing else: `PanelConfirmService.confirm(request)`, `PanelToastService.show(message)`, `PanelClipboardService.copy(text)` and the `PanelTooltipDirective` attribute are the only entry points a surface uses.

## Intent coverage

- SC2
- SC3

## Acceptance criteria

1. The toast has exactly one definition — `apps/angular-ai-devtools/src/app/panel-toast.service.ts` — reachable from the shell a panel route renders, and a surface raises one through it; no component in this task renders a banner, a paragraph or a block of its own for the message.
2. The tooltip has exactly one definition — the directive in `apps/angular-ai-devtools/src/app/panel-tooltip.ts` — carried by the shell's controls and shown on focus as well as hover; no component sets a native title attribute as a tooltip, and no second tooltip element exists.
3. The clipboard has exactly one definition — `apps/angular-ai-devtools/src/app/panel-clipboard.service.ts` — and writes through `navigator.clipboard` only: no `execCommand` appears in it, and `copy(text)` resolves `copied` only after the write resolved, `cannot-tell` with its reason when the API is absent.
4. SC2: `scripts/panel-services-guard.test.mjs` reddens when a page protocol call is added to any file under `apps/` or `extension/` outside specs, naming the file and the line the mutant added; its exemption list is empty, and a mutant that adds an exemption reddens too, so the guard cannot be widened.
5. SC3: the same guard reddens naming both definitions — the original's file and line and the copy's — when a mutant copies one of the four behaviours into a second file, and reddens naming the service that lost its single definition when one is duplicated inside its own tree.
6. E4: `apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts` drives a document with no `navigator.clipboard` and asserts the answer is `cannot-tell` with its reason word — not `copied` and not a rejection.
7. `npm run check` and `npx nx run angular-ai-devtools:test` are green at this head, and `scripts/panel-confirm-gate.test.mjs` is green against the extended shell.

## Verify

```bash
node --test scripts/panel-services-guard.test.mjs && npx prettier --check apps/angular-ai-devtools/src/app/panel-toast.service.ts apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts apps/angular-ai-devtools/src/app/panel-tooltip.ts apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts apps/angular-ai-devtools/src/app/panel-clipboard.service.ts apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts apps/angular-ai-devtools/src/app/panel-shell.component.ts apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts scripts/panel-services-guard.test.mjs && npx nx run angular-ai-devtools:test && npm run check
```

## Log

- pending — sliced by the planner at M072's plan gate
- Landed paths: `apps/angular-ai-devtools/src/app/panel-clipboard.service.spec.ts`, `apps/angular-ai-devtools/src/app/panel-clipboard.service.ts`, `apps/angular-ai-devtools/src/app/panel-shell.component.spec.ts`, `apps/angular-ai-devtools/src/app/panel-shell.component.ts`, `apps/angular-ai-devtools/src/app/panel-toast.service.spec.ts`, `apps/angular-ai-devtools/src/app/panel-toast.service.ts`, `apps/angular-ai-devtools/src/app/panel-tooltip.spec.ts`, `apps/angular-ai-devtools/src/app/panel-tooltip.ts`, `scripts/panel-bundle-budget.test.mjs`, `scripts/panel-confirm-gate.test.mjs`, `scripts/panel-services-guard.test.mjs` — each is read from this tree, ready.
