---
id: T002
title: One shared answer block, harvested from the four shapes
wave: 2
status: pending
deps: []
agent: null
base: null
worktree: null
task_branch: null
files:
- apps/angular-ai-devtools/src/app/answer-block.component.ts
- apps/angular-ai-devtools/src/app/answer-block.component.spec.ts
- apps/angular-ai-devtools/src/app/answer-block.ts
- scripts/answer-block.test.mjs
---

# T002 — One shared answer block, harvested from the four shapes

## Context

C4 records why the first shape failed: `answerBlock(value, className)` returned a runtime HTML string, which can only be
rendered through `[innerHTML]`, and that path loses `data-testid` to Angular's sanitizer, loses the compiled content
attribute so `.ai-answer[_ngcontent-…]` stops matching, and needs the platform-browser package for a bypass that reddens
the held-out harness from four to seven. The mechanism the research actually pointed at
(`error-explainer.component.ts:21`) interpolates at **source** level, where Angular still compiles the element.

## Approach

Declare the block as a standalone component, so the paragraph is compiled once and rendered in place:

```ts
@Component({
  selector: 'app-answer',
  template: `<p [class]="className()" data-testid="ai-answer">{{ value() }}</p>`,
})
export class AnswerBlockComponent {
  readonly value = input.required<string>();
  readonly className = input<string>('');
}
```

The host element is the price of compilation and is the only structural difference from today's markup; the paragraph
inside it is byte-identical to what each site renders now, and the component keeps `display: contents` in its own styles
so it adds no box. `answer-block.component.ts` renders nothing for an empty value — the whole host is absent — because
every one of the four shapes renders nothing when its answer is null (E1).

The two shapes the record holds are carried by the `className` input: `ai-answer` for the six classed sites, none for
the three unclassed ones.

`scripts/answer-block.test.mjs` reads each component file and asserts the paragraph is constructed only inside
`answer-block.component.ts`; its ceiling map is lowered to zero by T003 as each site moves.

## Intent coverage

- SC2
- SC3
- SC4

## Acceptance criteria

1. The component renders `<p data-testid="ai-answer">` with the class it is given, and renders nothing at all for an empty
   value; a mutant that renders an empty paragraph reddens naming the empty case.
2. A mutant that adds a second definition — the paragraph written into any component template — reddens naming that
   surface and the file that already defines it.
3. It carries no picker and no chain, and a mutant that gives it either reddens naming the surface whose own picker it
   would replace.
4. Its own spec mounts it through `TestBed` and reads the rendered paragraph, so the shape is proved by rendering rather
   than by reading source text.

## Files

Every path this task may touch, and nothing else:

- `apps/angular-ai-devtools/src/app/answer-block.component.ts`
- `apps/angular-ai-devtools/src/app/answer-block.component.spec.ts`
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
- 2026-11-26: reset to pending by the plan repair. This task landed at `9996a3f4` with the runtime-string
  `answerBlock(value, className)`, and C4 measured that shape unrenderable without `[innerHTML]` — the sanitizer strips
  `data-testid`, the compiled content attribute is lost so `.ai-answer[_ngcontent-…]` stops matching, and the bypass
  needs the platform-browser package. The contract is now a compiled `AnswerBlockComponent`, so this task is rebuilt
  rather than restored: `answer-block.ts` joins its files because the superseded module must be removed, not left
  behind as a second definition.
