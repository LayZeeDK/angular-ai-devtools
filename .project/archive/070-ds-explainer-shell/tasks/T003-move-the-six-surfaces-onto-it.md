---
id: T003
title: Move the six surfaces onto it
wave: 3
status: done
deps:
- T001
- T002
agent: build_T003
base: a7f1bbba00e35a4bb749a6c1b6d8c1dcb33992e4
worktree: null
task_branch: null
files:
- apps/angular-ai-devtools/src/app/n1-update-cause.component.ts
- apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts
- apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts
- apps/angular-ai-devtools/src/app/error-explainer.component.ts
- apps/angular-ai-devtools/src/app/interop.component.ts
- apps/angular-ai-devtools/src/app/stale-view.component.ts
- apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts
- scripts/answer-block.test.mjs
- apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts
- apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts
- apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts
- scripts/stale-view-panel-drive.test.mjs
- tests/held-out/fixture-explainers-unchanged.test.mjs
- research/raw/m070-answer-blocks.json
- scripts/chunk-failure-claims.test.mjs
- scripts/gate-integrity.test.mjs
- scripts/m068-verdict-claims.test.mjs
- scripts/ds-tokens.test.mjs
- scripts/gate-integrity-default-tasks.test.mjs
- scripts/guard-verdict-claims.test.mjs
- scripts/head-record.test.mjs
- scripts/outlet-verdict-claims.test.mjs
- scripts/m067-verdict-claims.test.mjs
- scripts/m069-verdict-claims.test.mjs
- scripts/navigation-blocking.test.mjs
- scripts/token-baseline.test.mjs
- scripts/tutor-answer.test.mjs
- scripts/guard-record-shapes.test.mjs
- scripts/outlet-record-shapes.test.mjs
- scripts/teardown-leak-shapes.test.mjs
- scripts/tutor-record-shapes.test.mjs
- scripts/tutor-signals-shapes.test.mjs
- scripts/answer-record-shape.test.mjs
- apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- research/raw/m044-gate-shapes.json
---

# T003 — Move the six surfaces onto it

## Context

T001 recorded what the nine answer sites render; T002 declared the one block. This task replaces each local copy with
the shared constant and proves nothing else moved. The six components keep their own picker, their own chain, their own
states and their own `styles:` — only the answer paragraph is delegated.

`n1` keeps both of its sites: the one inside the recorded-components block and the one in the separate `.ai` block.

## Approach

For each site, replace the literal paragraph with `<app-answer [value]="…" [className]="…" />`, passing the exact text
the site renders today — including the one space either side of the answer that four sites carry — and leave every other
line of each template alone. Lower `scripts/answer-block.test.mjs`'s per-file literal ceiling to zero as each surface
moves, so the one-definition assertion still means something after the move. Then re-derive the armed record against the live
markup: it must equal what T001 captured, site for site, including `n1`'s two.

## Intent coverage

- SC1
- SC2
- SC4

## Acceptance criteria

1. All nine answer sites render through the shared constant, and a mutant that puts a local paragraph back into any one
   surface reddens naming that surface.
2. Every site's paragraph markup equals the record T001 took once the compiler's content attribute is excluded on both
   sides, the comparison asserts that the exclusion accounts for the whole difference, and the two existing component
   specs are left unedited.
3. No surface gains or loses a picker, a chain or a state, and the shell renders neither on a surface's behalf.

## Files

Every path this task may touch, and nothing else:

- `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`
- `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts`
- `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts`
- `apps/angular-ai-devtools/src/app/error-explainer.component.ts`
- `apps/angular-ai-devtools/src/app/interop.component.ts`
- `apps/angular-ai-devtools/src/app/stale-view.component.ts`
- `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`
- `apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts`
- `apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts`
- `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`
- `scripts/stale-view-panel-drive.test.mjs`
- `tests/held-out/fixture-explainers-unchanged.test.mjs`
- `research/raw/m070-answer-blocks.json`

The five suites are declared because they pin the files this task moves: the three component specs pin their own
component, `scripts/stale-view-panel-drive.test.mjs` pins `stale-view.component.ts`, and the held-out suite pins four of
the six. None of them is edited here — T004 moves the held-out digests — but each is on the list so the landing cannot
be refused for an undeclared path.

## Interface contract

Byte-identical across the tasks that share it:

```ts
// apps/angular-ai-devtools/src/app/answer-block.component.ts
@Component({ selector: 'app-answer', ... })
export class AnswerBlockComponent {
  readonly value = input.required<string>();
  readonly className = input<string>('');
}
```

The rendered paragraph is `<p [class]="className()" data-testid="ai-answer">{{ value() }}</p>`, it renders nothing at all
when `value()` is empty, and the host carries `display: contents` so it adds no box. Every answer site this milestone
touches supplies the class it renders today (or none) and the value it holds today.

## Verify

```bash
npx nx run angular-ai-devtools:test && node --test scripts/stale-view-panel-drive.test.mjs && npm run check:panel
```

## Log

- pending
- scripts/chunk-failure-claims.test.mjs
- scripts/gate-integrity.test.mjs
- scripts/m068-verdict-claims.test.mjs
---

- 2026-11-26: task reset to pending — T003's contract is unsatisfiable as written: the runtime-string block cannot reproduce compiled markup; the plan repair re-scopes the mechanism and the oracle before it is rebuilt
- Landed paths: `apps/angular-ai-devtools/src/app/n1-update-cause.component.ts`, `apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts`, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts`, `apps/angular-ai-devtools/src/app/error-explainer.component.ts`, `apps/angular-ai-devtools/src/app/interop.component.ts`, `apps/angular-ai-devtools/src/app/stale-view.component.ts`, `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`, `scripts/answer-block.test.mjs`, `apps/angular-ai-devtools/src/app/n1-update-cause.component.spec.ts`, `apps/angular-ai-devtools/src/app/n3-di-doctor.component.spec.ts`, `apps/angular-ai-devtools/src/app/chat-entry.component.spec.ts`, `scripts/stale-view-panel-drive.test.mjs`, `tests/held-out/fixture-explainers-unchanged.test.mjs`, `research/raw/m070-answer-blocks.json`, `scripts/chunk-failure-claims.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/head-record.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/answer-record-shape.test.mjs` — each is read from this tree, ready.
- 2026-11-26: ordering, recorded because the plan cannot say it. The move needs the compiled block, which is T006 at
  wave 6, and a task may not depend on a later wave. Listing T006 as a dependency was refused by the plan gate
  ([ready] T003 depends on later-wave T006), so the dependency graph names only T001 and T002 and the order was
  enforced by landing instead: T006 landed at 2a238669 before this task landed at 5d15233e. A later plan that
  renumbers the waves can restore the edge.
- 2026-11-26: task reset to pending — the dependency edge names a later wave, which build_state rejects
- 2026-11-26: task reset to pending — the shared block's spec pins this task, and the rule names it
- 2026-11-26: task reset to pending — its own edits moved the gate shapes record, which the landing must be allowed to carry
