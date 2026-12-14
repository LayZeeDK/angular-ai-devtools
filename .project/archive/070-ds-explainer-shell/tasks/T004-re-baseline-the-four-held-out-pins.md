---
id: T004
title: Re-baseline the four held-out pins
wave: 4
status: done
deps:
- T003
agent: build_T004
base: 583d77ea1447963d317dc324bd590046003d0cc6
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
node --test tests/held-out/fixture-explainers-unchanged.test.mjs
```

## Log

- pending
- 2026-11-26: the four pins moved, and nothing else in the file did. `git diff` shows four literal pairs only: no
  behavioural case, pinned question, asserted answer or comment about the pin's purpose was edited. Old to new, each new
  value measured with a real SHA-256 at this head rather than copied from the plan:
  n1 `790e7306…4a0e4c` → `a1d72dbb…6d34523`; n2 `43d8cd0c…cda1d58` → `6c38e530…729439c63`;
  n3 `0e87a59b…526d3f68` → `45931e31…afc94ca5`; error-explainer `528dc5e7…c43f1fc` → `ee616093…9b7bc18f`.
- 2026-11-26: why they moved, stated here because the file itself carries no note and should not: nine answer sites now
  render through `AnswerBlockComponent` (M070 T003), and `research/raw/m070-answer-blocks.json` proves each site's
  rendered paragraph is byte-identical to what it rendered before the move, once the compiler's content attribute is
  excluded on both sides. The pin's subject — that nobody edited an explainer's source **to suit the fixture** — is
  re-established from this baseline.
- 2026-11-26: the behavioural half was shown alive rather than assumed. Deleting the `di-doctor` route made the suite
  redden naming both the route and the explainer (`no route "di-doctor" … so N3 "DI Doctor" can no longer be reached and
  answers nothing`), and restoring the file byte-for-byte returned it to 10 pass / 0 fail. The temporary edit was never
  committed.
- Landed paths: `tests/held-out/fixture-explainers-unchanged.test.mjs` — each is read from this tree, ready.
