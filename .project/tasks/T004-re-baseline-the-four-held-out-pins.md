---
id: T004
title: Re-baseline the four held-out pins
wave: 4
status: pending
deps:
- T003
agent: null
base: null
worktree: null
task_branch: null
files:
- tests/held-out/fixture-explainers-unchanged.test.mjs
---

# T004 — Re-baseline the four held-out pins

## Context

`tests/held-out/fixture-explainers-unchanged.test.mjs:79-88` pins four of the six component files by SHA-256, and its
`checkPins()` at `:90-103` fails on any byte change. T003 edited all four, so the suite is red and the pins are the only
thing that is. The suite's own header (`:1-13`) states the pin's purpose: it "prove[s] nobody edited an explainer's
source to suit the fixture" and "prove[s] nothing about an answer".

## Approach

Move the four digests to the post-move values and prove the re-baseline cost nothing else:

1. Print each old and new digest, so a reviewer reads exactly what moved.
2. Edit nothing else in the file: every behavioural case, every pinned question and every asserted answer stays
   byte-identical, because templates are not what those cases read.
3. Delete the `di-doctor` route entry and show the behavioural cases redden, then restore it — proving the guard's
   remaining half is alive after the re-baseline rather than merely un-red.

## Intent coverage

- SC4

## Acceptance criteria

1. The four pins match the post-move files, and the old and new digests are both printed in this task's Log.
2. No behavioural case, pinned question or asserted answer in the suite is edited, and a diff limited to the four digest
   literals shows it.
3. A mutant that removes an explainer from the route table still reddens the behavioural cases after the re-baseline.

## Files

Every path this task may touch, and nothing else:

- `tests/held-out/fixture-explainers-unchanged.test.mjs`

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
node --test tests/held-out/fixture-explainers-unchanged.test.mjs
```

## Log

- pending
