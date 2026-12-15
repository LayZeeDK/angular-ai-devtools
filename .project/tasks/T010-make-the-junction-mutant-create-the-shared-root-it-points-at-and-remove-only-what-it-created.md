---
id: T010
title: Make the junction mutant create the shared root it points at and remove only what it created
wave: 8
deps: []
status: pending
agent: null
base: null
worktree: null
task_branch: null
files:
  - scripts/extension-profile-guard.test.mjs
  - scripts/gate-integrity.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/gate-stability-record.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/locale-correctness-shapes.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/token-baseline.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - research/raw/m044-gate-shapes.json
  - research/raw/m056-gate-stability.json
  - research/raw/m059-record-shapes.json
---

# T010 — Make the junction mutant create the shared root it points at and remove only what it created

## Context

P001 (the patch finding set written from the final review at the reviewed head `2c8b725b0f538a847cf8e91b154a37f83d9c394f`)
records that the project Verify failed in the isolation verify sidecar while it passed in the primary
checkout. `scripts/extension-profile-guard.test.mjs:903-908` opens its SC3 junction mutant with
`assert.ok(existsSync(sharedRoot), "... must exist in this checkout for the junction to resolve into it")`
where `sharedRoot` is `join(ROOT, '.commandcode', 'worktrees', '.browsers')` — a directory `.gitignore:11`
and `.gitignore:19` keep ignored. The primary checkout carries it, because a shared browser instance root
was created there; a clean verify sidecar is a fresh git worktree under that same ignored area and carries
none, so the suite fails on its own precondition before the refusal it exists to prove is ever exercised,
and the whole project Verify goes red in the sidecar for a directory the test never needed to be there.

The refusal under test is layout-independent. `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts:236-241`
refuses a path whose resolved or canonical form carries a `.browsers` segment at all, whatever stays on
disk beside it, and `canonicalPath` at `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts:82-99`
resolves a handed path through every existing ancestor it can find, so the junction is seen as the
directory it points at the moment that directory exists. The test already carries the two halves this
task joins: `symlinkSync(sharedRoot, link, 'junction')` at :912 and the tail assertion at :974-977 that
removing the junction left the shared root itself standing. Only the precondition at :905-908 assumes a
carried layout instead of creating the one directory its own junction needs.

## Approach

1. Change only the junction mutant in `scripts/extension-profile-guard.test.mjs`, from the first line
   after its `test('SC3 mutant (E8): ...` declaration (line 903) to the end of that test. Every line
   `scripts/m074-verdict-claims.test.mjs` pins in this suite — 244, 245, 261, 275, 279, 324, 396, 452,
   498, 596, 600, 602, 605, 612, 618, 628, 638, 653, 657, 661, 668 and 903 — must keep its number and
   its text: add no line and delete no line above line 904, and add no new `test(` declaration to this
   suite, whose pinned declaration count is 20.
2. Replace the precondition assertion at :905-908 with a create-when-absent step. Compute
   `sharedRoot = join(ROOT, '.commandcode', 'worktrees', '.browsers')`; when `existsSync(sharedRoot)`
   is false, walk up from `sharedRoot` until the first ancestor that already exists, record every
   directory above that ancestor (deepest first), and create the chain with
   `mkdirSync(sharedRoot, { recursive: true })`. When the shared root already exists — the primary
   checkout — create nothing and record nothing, so a real shared instance root is never removed.
3. Keep the mutant's red proof intact and unchanged in meaning: the junction `symlinkSync(sharedRoot,
   link, 'junction')`, the handed `chrome-stable-nano` path asserted to carry no `.browsers` segment,
   the counting fake launch, the refusal assertions (names the handed path, states `resolves to`,
   states the shared instance root reason, names the shared root path, states the `tmp` remedy) and
   `fake.calls.length === 0`, with the diagnostic `console.log` and `t.diagnostic` kept.
4. Keep the tail assertion that `sharedRoot` still exists after the junction is removed, then remove
   exactly the directories this test recorded, deepest first, tolerating a non-empty or already-gone
   directory, and require every recorded directory to be gone afterwards. Both cleanups must run on
   every path, including a thrown assertion: the link and its holder in the existing `finally`, the
   recorded directories in an outer `finally` that runs after the shared-root-still-stands assertion
   (or in a `finally` around the whole body), so a red run leaves no directory this test created.
5. Do not touch `apps/angular-ai-devtools-extension-e2e/src/profile-guard.ts`, the specs or any other
   suite: the guard already refuses a resolved path inside the shared root, and the defect is this
   test's precondition. Widen no assertion, tolerance or timeout, add no `skip`, and delete no check.
   The guard suite is the only suite in the tree that required an ignored shared-artifact directory to
   pre-exist (the planner read every `.commandcode` reference under `scripts/` and
   `apps/angular-ai-devtools-extension-e2e/`; the rest hand paths lexically or read tracked files);
   the Verify proves no suite regressed to that shape.
6. Introduce no `handleRecord`, `postDestroy`, `leakedHandle` or NG0205 quotation into the tree:
   `research/raw/m059-record-shapes.json` counts those tokens across every suite and record, so an
   accidental one would move a value that has nothing to do with this task.
7. Write this task's Log entry before re-deriving anything, and name in it only paths this task's
   `files:` list declares. A backticked path token the task does not declare becomes a mention in
   `gate-integrity`'s fix-record reading, and that mention count is a value of
   `research/raw/m056-gate-stability.json`. The Log states, for each record re-derived, its byte count
   and sha256 before and after and the head it was measured at.
8. Re-derive in dependency order through each record's own armed writer, twice each (the second
   armed run must move no byte), and never hand-edit a byte of any of the three:
   - `M044_CAPTURE=1 node --experimental-strip-types --test scripts/gate-integrity.test.mjs` for
     `research/raw/m044-gate-shapes.json`. The guard suite is absent at the measured head, so its
     `suiteDiff` row's `addedLines` reads this file's own line count and `addedAssertionLines` its
     assertion lines, and this edit moves both.
   - `M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` for
     `research/raw/m059-record-shapes.json`, after the m044 record is current: it counts this tree's
     suites and records and quotes lines of that record, and it carries a tracked `capture.head` the
     landing compares to the head it lands on. Re-derive it even when its unarmed check passes.
   - `M056_CAPTURE=1 node --test scripts/gate-stability-record.test.mjs` for
     `research/raw/m056-gate-stability.json`, last: it reads the gate stages that read both records and
     the task Logs, and its `capture.head` stays the commit it was measured at by its own design.
9. Run `node --experimental-strip-types --test scripts/extension-profile-guard.test.mjs` in the
   primary and in a tree that carries no `.commandcode` area (the task Verify runs in a clean sidecar
   and is that second tree): the suite must be green in both, and
   `node --test scripts/m074-verdict-claims.test.mjs` must still pass with the record unmoved. No
   dependency is installed, no product source under `apps/angular-ai-devtools`, `extension/` or the
   companion package changes, and the panel entry is not rebuilt as a product change.

## Interface contract

None

## Intent coverage

- None

## Acceptance criteria

1. `scripts/extension-profile-guard.test.mjs` no longer requires the ignored shared instance root to
   pre-exist: the junction mutant creates `join(ROOT, '.commandcode', 'worktrees', '.browsers')` when
   it is absent, records only the directories it created, and removes exactly those afterwards, so the
   suite passes in the primary checkout and in a clean verify sidecar alike.
2. The mutant's red proof is intact: the handed profile path carries no `.browsers` segment, the
   refusal names the handed path, the resolved path (`resolves to`), the shared instance root reason,
   the shared root path and the `tmp` remedy, and the counting fake launch stays at zero calls; a
   guard that stopped refusing a junction into the shared root would still redden this test.
3. The suite leaves the tree as it found it: when it created the shared root, every directory it
   created is gone after the test, on a passing and on a throwing path; when the shared root already
   existed, nothing is created or removed and the shared root still exists after the junction is
   removed.
4. Every line `scripts/m074-verdict-claims.test.mjs` pins in the guard suite keeps its number and its
   text and the suite still declares 20 tests: `node --test scripts/m074-verdict-claims.test.mjs` is
   green unarmed at this head with `research/raw/m074-verdict-claims.json` unmoved.
5. `research/raw/m044-gate-shapes.json`, `research/raw/m059-record-shapes.json` and
   `research/raw/m056-gate-stability.json` are each re-derived at this head through their own armed
   writers in that order, after this task's Log entry is written; a second armed run moves no byte and
   the unarmed run of each suite is green; no record is hand-edited.
6. No suite, tolerance, timeout, budget or pin is weakened, no `skip` is added, no assertion is
   deleted, and no product source, spec or guard module changes: the edit is confined to the junction
   mutant of `scripts/extension-profile-guard.test.mjs`, and no token `handleRecord`, `postDestroy`,
   `leakedHandle` or NG0205 quotation is introduced anywhere.
7. The Log records the guard suite's green run in the clean checkout, the before/after byte count,
   sha256 and head of each re-derived record, and that the four supporting suites
   (`scripts/gate-integrity.test.mjs`, `scripts/m074-verdict-claims.test.mjs`,
   `scripts/gate-stability-record.test.mjs`, `scripts/teardown-leak-shapes.test.mjs`) are green at
   this head.

## Verify

```bash
node --experimental-strip-types --test scripts/extension-profile-guard.test.mjs && node --test scripts/m074-verdict-claims.test.mjs && node --test scripts/gate-stability-record.test.mjs && node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs
```

Heavy: yes

## Log

- pending — sliced by the planner as wave 8 (patch mode), from the P001 patch finding recorded at
  reviewed head `2c8b725b0f538a847cf8e91b154a37f83d9c394f`.
