---
id: T012
title: Re-derive the two story fixture records after the shape records
wave: 12
status: done
deps: [T011]
agent: build_T012
base: 583db92858d29d4af7f9db064707c9e73ffb66f9
worktree: null
task_branch: null
files:
  - research/raw/m077-story-explain-inputs.json
  - research/raw/m076-story-gap-inputs.json
  - scripts/story-explain-inputs.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/showcase-panel-unchanged.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/copy-check.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/story-explain-mutants.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/m080-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/story-gap.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/defer-payload-unchanged.test.mjs
  - scripts/defer-payload-cost-inputs.test.mjs
  - scripts/defer-payload-record-shape.test.mjs
  - scripts/m081-verdict-claims.test.mjs
---

# T012 — Re-derive the two story fixture records after the shape records

## Context

After T010 and T011 re-derived the M044, M059 and M055 shape records, whose bytes move the grep
readings `scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` measure,
`research/raw/m077-story-explain-inputs.json` and `research/raw/m076-story-gap-inputs.json` are
re-derived once more at this head through their own armed writers. Both suites read the panel counts,
the budget constants, the recordings rows and the story-file count at this head; the story-explain
grep covers the repository outside the project directory, so the three re-derived shape records'
bytes move its match count; the story-gap grep covers the product and script trees, so this
milestone's suites and records move its match count. Each record's `capture.head` is held to itself
rather than to HEAD.

## Approach

- Write this task's Log entry first, with the claims it will make: both records re-derived at this
  head after the shape records, each byte-stable on a second armed run, each unarmed run green and
  each `capture.head` held to itself, and no record hand-edited.
- Re-derive `research/raw/m077-story-explain-inputs.json` through
  `M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs` at
  this head; a second armed run moves no byte and the unarmed run is green.
- Re-derive `research/raw/m076-story-gap-inputs.json` through
  `M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs` at this
  head; a second armed run moves no byte and the unarmed run is green.
- Where a fixed reading inside either suite must move to the value this head measures — a grep match
  count or a recordings row count — the honest update is made here and named in the Log, with no
  other assertion or exclusion weakened; re-run the readers of both records so a moved value reddens
  here rather than in the project verify.
- Touch no product source, fixture, manifest row, task log or other record; **no task Log may name a
  file path** after its placeholder; nothing is installed.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `research/raw/m077-story-explain-inputs.json` is re-derived at this head after the shape records
   through its own armed writer `M077_CAPTURE=1 node --experimental-strip-types --test
   scripts/story-explain-inputs.test.mjs`; a second armed run moves no byte, the unarmed run is
   green and its `capture.head` is held to itself rather than HEAD.
2. `research/raw/m076-story-gap-inputs.json` is re-derived at this head after the shape records
   through its own armed writer `M076_CAPTURE=1 node --experimental-strip-types --test
   scripts/story-gap-inputs.test.mjs`; a second armed run moves no byte, the unarmed run is green and
   its `capture.head` is held to itself rather than HEAD.
3. Any fixed reading that moved — a grep match count or a recordings row count — is the value this
   head measures and is named in the Log, with no other assertion or exclusion weakened; no record
   is hand-edited and no product source, fixture, manifest row, task log or other record is touched.
4. The Verify runs both armed captures, both unarmed suites, `npm run check` and ends with
   `npx prettier --check` on every touched file; the Log records each record's bytes and sha256
   before and after, the head each was captured at, the moved readings and that the second armed
   runs moved no byte, and the placeholder Log line names no path.

## Verify

```bash
M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs && M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs && node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs scripts/story-gap-inputs.test.mjs && npm run check && npx prettier --check research/raw/m077-story-explain-inputs.json research/raw/m076-story-gap-inputs.json scripts/story-explain-inputs.test.mjs scripts/story-gap-inputs.test.mjs
```

## Log

- pending — sliced by the planner at M081's plan gate. This Log records each re-derived record's bytes and sha256 before and after, the head each was captured at, the moved grep and row readings, the second armed runs' idempotence and that no other assertion was weakened.
- 2026-12-17: task reset to pending — plan-files named the head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m059-record-shapes.json and research/raw/m055-record-shapes.json (written by declared suites scripts/ds-story-inputs.test.mjs, scripts/teardown-leak-shapes.test.mjs and scripts/tutor-record-shapes.test.mjs) and research/raw/m076-story-gap-inputs.json (declared) undeclared by T012, and all are read by scripts/defer-payload-unchanged.test.mjs, so this task declares the reader suite scripts/defer-payload-unchanged.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m080-verdict-claims.json (written by declared suite scripts/m080-verdict-claims.test.mjs and read by scripts/defer-payload-cost-inputs.test.mjs) and the head-pinned record research/raw/m081-verdict-claims.json (written by scripts/m081-verdict-claims.test.mjs and read by scripts/defer-payload-cost-inputs.test.mjs) undeclared by T012, both whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-cost-inputs.test.mjs instead and exempts the records in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m081-defer-payload-cost-inputs.json (written by declared suite scripts/defer-payload-cost-inputs.test.mjs with M081_CAPTURE=1 and read by scripts/defer-payload-record-shape.test.mjs) undeclared by T012, whose capture.head is not the landing head, so this task declares the reader suite scripts/defer-payload-record-shape.test.mjs instead and exempts the record in this Log, touching no record
- 2026-12-17: task reset to pending — plan-files named the head-pinned record research/raw/m081-defer-payload-cost-inputs.json read by scripts/m081-verdict-claims.test.mjs and the head-pinned record research/raw/m081-verdict-claims.json that reader suite writes with M081_CAPTURE=1 and scripts/defer-payload-cost-inputs.test.mjs reads, undeclared by T012; their capture.head is not the landing head, so this task declares the reader suite scripts/m081-verdict-claims.test.mjs instead and exempts the records in this Log, touching no record
- claims this task re-derives `research/raw/m077-story-explain-inputs.json` and `research/raw/m076-story-gap-inputs.json` at this head after the shape records through their own armed writers (`M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs` and `M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs`), each byte-stable on a second armed run, each `capture.head` held to itself rather than HEAD, each unarmed run green, any fixed reading that moved named honestly and updated here, and no record hand-edited, no suite, count, pin or tolerance weakened and no product source, fixture, manifest row or other record touched.
- 2026-12-17: re-derived both story fixture records at head `710ed80da9a85e11b31baa33b55ec190fb7cce0e` (the base this task activated at) through their own armed writers after the T010/T011 shape records, nothing hand-edited and no suite, count, pin or tolerance weakened. `research/raw/m077-story-explain-inputs.json` re-derived through `M077_CAPTURE=1 node --experimental-strip-types --test scripts/story-explain-inputs.test.mjs`: before 5488 bytes sha256 `a0b0540a282ebdc17eb8455ad2c192568f2cbbc781977ecfd2cdb84b60f97e5a`, after 5488 bytes sha256 `a0b0540a282ebdc17eb8455ad2c192568f2cbbc781977ecfd2cdb84b60f97e5a` (the armed writer reported nothing moved, nothing written — the record was already the fixed point of this head's derivation), captured at its own capture.head `07e55c233c9d5c9ce69589a8a521271bd4e9150e` held to itself rather than HEAD, its second armed run moved no byte (armed idempotence 5488 bytes sha256 `a0b0540a282ebdc17eb8455ad2c192568f2cbbc781977ecfd2cdb84b60f97e5a` before and after) and its unarmed run is green at 14 tests (15 armed). `research/raw/m076-story-gap-inputs.json` re-derived next through `M076_CAPTURE=1 node --experimental-strip-types --test scripts/story-gap-inputs.test.mjs`: before 3825 bytes sha256 `ddf0cb9bb261e05d337551964ee98d88e8e84892ec03510798964a335fad679d`, after 3825 bytes sha256 `ddf0cb9bb261e05d337551964ee98d88e8e84892ec03510798964a335fad679d` (nothing moved, nothing written), captured at its own capture.head `f76befa78cf3ef1e8f2d6ac48defc4975e1723f3` held to itself rather than HEAD, its second armed run moved no byte (3825 bytes sha256 `ddf0cb9bb261e05d337551964ee98d88e8e84892ec03510798964a335fad679d` before and after) and its unarmed run is green at 12 tests (13 armed). Moved readings: none — the T010/T011 shape records moved their bytes without moving the measured lines (the M044 gate-shape record still carries 20 story-explain matching lines, the M059 and M055 shape records carry 0), so `research/raw/m077-story-explain-inputs.json` still measures story-explain grep exit 0 with 1029 matches, 41 panel surfaces, 41 loader keys, 10 written route literals, 51 ordered paths, 204 digest rows, 31 copy-record surfaces with 213 sentences compared, the M081 budget baseline 535.44 kB with declared move 75.97 kB and ceiling 611.41 kB, 44 recordings rows beside its own row, 11 .stories.* files, 3 Storybook package mentions and 3 content-script declarations with 0 all_frames, and `research/raw/m076-story-gap-inputs.json` still measures 41 panel surfaces, 41 loader keys, 51 ordered paths, 204 digest rows, 0 pane sentences, the same M081 budget, 3 content-script declarations with 0 all_frames, 11 .stories.* files and story-gap grep exit 0 with 278 matches; no fixed reading inside `scripts/story-explain-inputs.test.mjs` or `scripts/story-gap-inputs.test.mjs` moved and neither suite is edited, their fixed readings 11 .stories.* files and 278 story-gap matches being the values this head measures. Both suites are non-empty and redden on a mutant with byte-identical restore: `scripts/story-explain-inputs.test.mjs` 14 tests red on its fixed story-file reading 11 -> 12 (13 pass, 1 fail, AssertionError the tree carries 11 .stories.* file(s), where this head carries the eleven .stories.* files: five design-system stories and six showcase stories; actual 11, expected 12), restored byte-identical at sha256 `0cee5d2d34a3ff052cc34c061c931d2325134fc0f399558ad75e4d06fd574d3c`; `scripts/story-gap-inputs.test.mjs` 12 tests red on its fixed story-gap match reading 278 -> 279 (11 pass, 1 fail, AssertionError the story-gap git grep matches the code, route, pane and suites this head carries; actual 278, expected 279), restored byte-identical at sha256 `19c8c9d2dd3461d0a73e17150f22286e0b224e7b0aa6324634ecfb3bb6a4846a`. The readers of both records re-run green at this head: `scripts/gate-integrity.test.mjs` 40 tests, `scripts/showcase-stories-inputs.test.mjs` 24, `scripts/ds-story-inputs.test.mjs` 13, `scripts/defer-payload-unchanged.test.mjs` 19, `scripts/story-explain.test.mjs` 32, `scripts/story-explain-mutants.test.mjs` 27, `scripts/story-gap.test.mjs` 42, `scripts/story-gap-mutants.test.mjs` 32, 255 tests in 12 suites with `scripts/m077-verdict-claims.test.mjs` and `scripts/m076-verdict-claims.test.mjs` standing down at 0 tests by design. The Verify ran literally and exited 0: both armed captures, both unarmed suites (26 tests), npm run check (exit 0, fix-record 0 findings) and npx prettier --check on `research/raw/m077-story-explain-inputs.json`, `research/raw/m076-story-gap-inputs.json`, `scripts/story-explain-inputs.test.mjs` and `scripts/story-gap-inputs.test.mjs` printing All matched files use Prettier code style!; extension/panel/index.html was not rebuilt and no dependency was installed. The head-pinned records research/raw/m078-ds-story-inputs.json, research/raw/m080-verdict-claims.json, research/raw/m059-record-shapes.json, research/raw/m055-record-shapes.json, research/raw/m081-defer-payload-cost-inputs.json and research/raw/m081-verdict-claims.json are exempted in this Log rather than touched, their reader suites `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs` and `scripts/m081-verdict-claims.test.mjs` being declared here instead.
- Landed paths: `research/raw/m077-story-explain-inputs.json`, `research/raw/m076-story-gap-inputs.json`, `scripts/story-explain-inputs.test.mjs`, `scripts/story-gap-inputs.test.mjs`, `scripts/capability-guidance-inputs.test.mjs`, `scripts/recordings-manifest.test.mjs`, `scripts/showcase-panel-unchanged.test.mjs`, `scripts/prompt-capability-guide.test.mjs`, `apps/angular-ai-devtools/src/app/panel-demo.spec.ts`, `apps/angular-ai-devtools/src/app/story-explain.component.spec.ts`, `scripts/copy-check.test.mjs`, `scripts/ds-story-inputs.test.mjs`, `scripts/gate-integrity.test.mjs`, `scripts/prompt-capability.test.mjs`, `scripts/ds-panel-unchanged.test.mjs`, `scripts/ds-story-mutants.test.mjs`, `scripts/ds-tokens.test.mjs`, `scripts/gate-integrity-default-tasks.test.mjs`, `scripts/head-record.test.mjs`, `scripts/m067-verdict-claims.test.mjs`, `scripts/showcase-stories-inputs.test.mjs`, `scripts/m068-verdict-claims.test.mjs`, `scripts/m069-verdict-claims.test.mjs`, `scripts/m075-verdict-claims.test.mjs`, `scripts/m076-verdict-claims.test.mjs`, `scripts/m077-verdict-claims.test.mjs`, `scripts/story-gap-mutants.test.mjs`, `scripts/story-explain-mutants.test.mjs`, `scripts/m078-verdict-claims.test.mjs`, `scripts/m079-verdict-claims.test.mjs`, `scripts/m080-verdict-claims.test.mjs`, `scripts/navigation-blocking.test.mjs`, `scripts/outlet-verdict-claims.test.mjs`, `scripts/story-gap.test.mjs`, `scripts/chunk-failure-claims.test.mjs`, `scripts/guard-verdict-claims.test.mjs`, `scripts/m072-verdict-claims.test.mjs`, `scripts/m073-verdict-claims.test.mjs`, `scripts/m074-verdict-claims.test.mjs`, `scripts/prompt-capability-unchanged.test.mjs`, `scripts/story-explain.test.mjs`, `scripts/storybook-mutants.test.mjs`, `scripts/token-baseline.test.mjs`, `scripts/tutor-answer.test.mjs`, `scripts/guard-record-shapes.test.mjs`, `scripts/outlet-record-shapes.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`, `scripts/tutor-record-shapes.test.mjs`, `scripts/tutor-signals-shapes.test.mjs`, `scripts/teardown-leak.test.mjs`, `scripts/defer-payload-unchanged.test.mjs`, `scripts/defer-payload-cost-inputs.test.mjs`, `scripts/defer-payload-record-shape.test.mjs`, `scripts/m081-verdict-claims.test.mjs` — each is read from this tree, ready.
