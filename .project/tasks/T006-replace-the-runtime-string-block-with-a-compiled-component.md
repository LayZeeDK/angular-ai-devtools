---
id: T006
title: Replace the runtime-string block with a compiled component
wave: 6
status: done
deps:
- T002
agent: build_T006
base: 83a34a97b071446e045c01fd884c7358a9bde584
worktree: null
task_branch: null
files:
- apps/angular-ai-devtools/src/app/answer-block.component.ts
- apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- apps/angular-ai-devtools/src/app/answer-block.ts
- scripts/answer-block.test.mjs
---

# T006 — Replace the runtime-string block with a compiled component

## Context

T002 landed `answerBlock(value, className)`, which returns a paragraph as an HTML string, and it is in the tree at
`bf17c8ce`'s successor `9996a3f4`. C4 records why it cannot serve the milestone: an HTML string can only be rendered
through `[innerHTML]`, and that path loses `data-testid` to Angular's sanitizer, loses the compiled content attribute so
`.ai-answer[_ngcontent-…]` stops matching, and needs the platform-browser package for a bypass — which reddens the
held-out harness from four to seven. T003 measured this and stopped rather than landing it.

T002 is a landed task, and the recovery gate deliberately freezes a landed task's contract during a plan repair
(`build_recovery.py:344-350`). So the supersession is expressed the way the gate permits: as this task, which replaces the
superseded module instead of rewriting the one that landed it.

## Approach

Declare the block as a standalone component so the paragraph is compiled in place, then remove the runtime-string module
so only one definition exists:

```ts
@Component({
  selector: 'app-answer',
  template: `<p [class]="className()" data-testid="ai-answer">{{ value() }}</p>`,
  styles: [':host { display: contents; }'],
})
export class AnswerBlockComponent {
  readonly value = input.required<string>();
  readonly className = input<string>('');
}
```

`answer-block.ts` is deleted in this task, not left behind: a second definition of the paragraph is exactly what SC3
forbids, and `scripts/answer-block.test.mjs`'s one-definition scan would otherwise pass against a file nobody renders.
The suite is retargeted at the component — it reads each surface and asserts the paragraph is constructed only inside
`answer-block.component.ts`, with the per-file ceiling lowered to zero as T003 moves each site.

## Intent coverage

- SC1
- SC2
- SC3
- SC4

## Acceptance criteria

1. The component renders `<p data-testid="ai-answer">` with the class it is given and renders nothing at all for an empty
   value; its own spec mounts it through `TestBed` and reads the rendered paragraph, so the shape is proved by rendering.
2. A mutant that writes the paragraph into any component template reddens naming that surface and the one file that
   already defines it.
3. `answer-block.ts` no longer exists, and a mutant that restores it as a second definition reddens naming both files.
4. It carries no picker and no chain, and a mutant that gives it either reddens naming the surface whose own picker it
   would replace.

## Files

Every path this task may touch, and nothing else:

- `apps/angular-ai-devtools/src/app/answer-block.component.ts`
- `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`
- `apps/angular-ai-devtools/src/app/answer-block.ts`
- `scripts/answer-block.test.mjs`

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
node --test scripts/answer-block.test.mjs && npx nx run angular-ai-devtools:test --include=**/answer-block.component.spec.ts
```

## Log

- pending
- Landed paths: `apps/angular-ai-devtools/src/app/answer-block.component.ts`, `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`, `apps/angular-ai-devtools/src/app/answer-block.ts`, `scripts/answer-block.test.mjs` — each is read from this tree, ready.
