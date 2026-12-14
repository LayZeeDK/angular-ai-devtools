---
id: T002
title: One shared answer block, harvested from the four shapes
wave: 2
status: done
deps: []
agent: build_T002
base: add8554c5e5b519ade8be63b09c0caea96096059
worktree: null
task_branch: null
files:
- apps/angular-ai-devtools/src/app/answer-block.ts
- scripts/answer-block.test.mjs
---

# T002 — One shared answer block, harvested from the four shapes

## Context

Research measured four distinct answer-block shapes across nine sites and chose the mechanism for one property: the
rendered output must not change. `error-explainer.component.ts:21` already interpolates an imported TS constant into an
element that keeps its literal `class` and `data-testid`, so a constant is this tree's own precedent; a standalone
component would add a host element at nine sites and break the `.ai-answer` rules that live in the parents' `styles:`
(`n1:152-160`, `n2:220-229`), and the tree has never used `<ng-content>`, `ngTemplateOutlet` or a `@Directive`.

## Approach

Declare the block once, as the markup each site needs rather than as one standardised paragraph: a function that takes
the answer value and the site's own `class` and returns the element's markup, so a site keeps what it renders today and
loses only its own copy of the structure. Two shapes exist because the record shows two: a classed paragraph and an
unclassed one, and the function renders whichever the site asks for.

The suite proves one definition: no other module in `apps/angular-ai-devtools/src/app/` may contain a
`data-testid="ai-answer"` literal, and a mutant that copies the paragraph back into one surface reddens naming it.

## Intent coverage

- SC2
- SC3
- SC4

## Acceptance criteria

1. The block is declared once and renders both shapes the record carries, with the `class` and `data-testid` each site
   passes through unchanged.
2. A mutant that adds a second definition — a copy of the paragraph inside any component template — reddens naming the
   surface it was added to and the file that already defines it.
3. The constant carries no picker and no chain, and a mutant that gives it either reddens naming the surface whose own
   picker it would replace.

## Files

Every path this task may touch, and nothing else:

- `apps/angular-ai-devtools/src/app/answer-block.ts`
- `scripts/answer-block.test.mjs`
- `scripts/gate-integrity.test.mjs`

## Interface contract

Byte-identical across the tasks that share it:

```ts
// apps/angular-ai-devtools/src/app/answer-block.ts
export function answerBlock(value: string, className?: string): string;

export const ANSWER_TESTID = 'ai-answer';
```

`answerBlock` returns the paragraph markup for a non-empty value and the empty string for an empty one, so a null answer
renders nothing at all rather than an empty paragraph. Every answer site this milestone touches passes its own `class`
(or none) and its own value, and keeps the `data-testid` the record names.

## Verify

```bash
node --test scripts/answer-block.test.mjs && npm run check:panel
```

## Log

- pending
- Landed paths: `apps/angular-ai-devtools/src/app/answer-block.ts`, `scripts/answer-block.test.mjs` — each is read from this tree, ready.
