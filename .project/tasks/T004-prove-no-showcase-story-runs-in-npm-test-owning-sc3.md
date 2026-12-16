---
id: T004
title: Prove no showcase story runs in `npm test`, owning SC3
wave: 4
status: pending
deps: [T002]
agent: null
base: null
worktree: null
task_branch: null
files:
  - scripts/showcase-test-chain.test.mjs
  - scripts/gate-integrity.test.mjs
  - apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts
  - scripts/capability-guidance-inputs.test.mjs
  - scripts/ds-panel-unchanged.test.mjs
  - scripts/ds-story-inputs.test.mjs
  - scripts/ds-story-mutants.test.mjs
  - scripts/ds-tokens.test.mjs
  - scripts/prompt-capability-guide.test.mjs
  - scripts/prompt-capability.test.mjs
  - scripts/gate-integrity-default-tasks.test.mjs
  - scripts/head-record.test.mjs
  - scripts/m069-verdict-claims.test.mjs
  - scripts/m078-verdict-claims.test.mjs
  - scripts/outlet-verdict-claims.test.mjs
  - scripts/recordings-manifest.test.mjs
  - scripts/guard-verdict-claims.test.mjs
  - scripts/m067-verdict-claims.test.mjs
  - scripts/m068-verdict-claims.test.mjs
  - scripts/m079-verdict-claims.test.mjs
  - scripts/navigation-blocking.test.mjs
  - scripts/chunk-failure-claims.test.mjs
  - scripts/copy-check.test.mjs
  - scripts/m072-verdict-claims.test.mjs
  - scripts/m073-verdict-claims.test.mjs
  - scripts/m074-verdict-claims.test.mjs
  - scripts/m075-verdict-claims.test.mjs
  - scripts/m076-verdict-claims.test.mjs
  - scripts/m077-verdict-claims.test.mjs
  - scripts/prompt-capability-unchanged.test.mjs
  - scripts/story-explain-inputs.test.mjs
  - apps/angular-ai-devtools/src/app/story-explain.component.spec.ts
  - scripts/story-explain-mutants.test.mjs
  - scripts/story-explain.test.mjs
  - scripts/story-gap-inputs.test.mjs
  - scripts/story-gap-mutants.test.mjs
  - scripts/storybook-mutants.test.mjs
  - scripts/token-baseline.test.mjs
  - apps/angular-ai-devtools/src/app/panel-demo.spec.ts
  - scripts/story-gap.test.mjs
  - scripts/tutor-answer.test.mjs
  - scripts/tutor-record-shapes.test.mjs
  - scripts/guard-record-shapes.test.mjs
  - scripts/outlet-record-shapes.test.mjs
  - scripts/teardown-leak-shapes.test.mjs
  - scripts/tutor-signals-shapes.test.mjs
  - scripts/teardown-leak.test.mjs
  - scripts/showcase-stories-inputs.test.mjs
---

# T004 — Prove no showcase story runs in `npm test`, owning SC3

## Context

The test chain at this head is `package.json`'s five-stage `scripts.test` —
`node --experimental-strip-types --test "scripts/**/*.test.mjs" "extension/**/*.test.mjs"
"src/**/*.test.ts" "src/**/*.spec.ts"`, `node scripts/run-user-scope-tests.mjs`, `npm run
test:skills`, `npm run test:app` and `npm run test:held-out` — beside the panel test target at
`apps/angular-ai-devtools/project.json` (`@angular/build:unit-test`, include `**/*.spec.ts`, exclude
`**/*.node.test.ts`). No chain glob matches `.stories.ts`: `research/raw/m078-ds-story-inputs.json`
records `measured.testChain.storyGlobMatches` 0, and `grep -n -i storybook package.json` prints only
the dependency line. No addon-vitest package, test-runner package, `test-storybook` script,
`test:stories` script or `play` function exists at this head (INTENT C7, C8).

T002 landed the six showcase story files as `.stories.ts` files under
`apps/angular-ai-devtools/src/showcase/` and the one declaration at
`apps/angular-ai-devtools/src/showcase/showcase-surfaces.ts`; no panel entry imports them and none
is a `panel-*.ts` file (`scripts/panel-copy.test.mjs:1305-1366` holds the copy-surface glob). The
story glob in `.storybook/main.ts` still matches only the five design-system stories at this task's
base; T005 re-baselines it. This task lands the SC3 proof and its `SUITE_DIFF_REASONS` row and
changes no configuration, manifest, story or record.

## Approach

- Write `scripts/showcase-test-chain.test.mjs` as the SC3 proof over committed text through the
  pure readers of `scripts/showcase-stories-readers.mjs`, writing no file, building nothing and
  starting no Storybook server, addon-vitest stage, watcher or port.
- Read `package.json`'s `scripts.test` and every stage it calls, and `apps/angular-ai-devtools/project.json`'s
  test target include and exclude, through `readTestChain`; refuse a chain whose stage list or glob
  list cannot be read, or that carries no readable test stage, naming the missing text rather than
  passing on nothing (E13); enumerate and report the stages and globs examined so the absent result
  is a reading over the chain and not a vacuous pass (E11).
- Enumerate the chain's globs (the four `node --test` globs, the `test:skills` glob, the panel test
  target include `**/*.spec.ts` over the panel source root and the held-out corpus glob) and apply
  every one to the six showcase story file paths; prove zero matches, stating the stages and globs
  examined and the six files they were applied to. A story named `*.spec.ts` under the panel app or
  under `src/` reddens naming the file and the glob that matched it, while the `.stories.ts` suffix
  is matched by none of the chain globs (E12).
- Refuse any stage or script naming a Storybook runner — `test-storybook`, `storybook test`,
  `@storybook/addon-vitest`, `@storybook/test-runner` — or a `test:stories` script, by name (E11,
  E13), and scan the npm scripts and configuration for a Storybook addon name; scan the six showcase
  story files and the declaration for a `play` function, an interaction test or any Storybook import,
  refusing each naming the file and token it found.
- Record the dismissed concurrency edge E14 as the static committed text it is: the stories, the
  manifests and the configuration are read synchronously at suite time and no Storybook server,
  addon-vitest stage, watcher or port exists or is started by this milestone; no test title or
  assertion claims a server started, a story rendered or the DevTools panel driven.
- Carry the named in-memory mutants, each applied to an in-memory copy so the tree is never written:
  a mutant wiring a Storybook test stage into `scripts.test` reddens naming the stage it added; a
  mutant wiring a runner into the panel test target reddens naming the target option; a mutant
  adding a `test:stories` script reddens naming the script; a mutant adding an `@storybook/addon-vitest`
  or `@storybook/test-runner` stage reddens naming the stage; a mutant naming a showcase story
  `*.spec.ts` under the panel app and one under `src/` reddens naming the file and the glob that
  matched it; a mutant adding a `play` function or Storybook import to a story reddens naming the
  file and token. Every empty or comment-only search space is refused by name and the suite proves
  every real file it read byte-identical by sha256 at the end.
- Append `scripts/showcase-test-chain.test.mjs`'s `SUITE_DIFF_REASONS` row to
  `scripts/gate-integrity.test.mjs` after its last block so no cited line above moves. Touch no
  manifest, project configuration, story, declaration or record; install nothing; claim no rendered
  story, started server or driven panel.

- Every suite the pinned-file closure names on a file this task changes is declared here and re-run
  where its assertion moves, so a landing cannot red a suite it did not declare; no earlier assertion
  is weakened and no expected count is loosened.

## Interface contract

None

## Intent coverage

- SC3

## Acceptance criteria

1. `scripts/showcase-test-chain.test.mjs` reads `package.json`'s `scripts.test` with every stage it
   calls and the panel test target's include and exclude, enumerates and reports the stages and
   globs examined, and refuses a chain whose stage list or glob list cannot be read, or that carries
   no readable test stage, naming the missing text rather than passing on nothing (E11, E13).
2. The suite holds SC3: no showcase story runs in `npm test`, proved by reading the chain as text —
   every one of the chain's globs is applied to the six showcase story files proving zero matches,
   the reading states the stages and globs examined, no Storybook runner or addon stage exists, and
   the dismissed concurrency edge E14 is recorded as static committed text with no server, watcher
   or port (E11, E12, E13, E14).
3. A mutant that wires a Storybook test stage into `scripts.test` or into the panel test target, or
   adds a `test:stories` script, reddens naming the stage or script it added; a mutant that names a
   showcase story so a chain glob matches it (a `*.spec.ts` file under the panel app or under `src/`)
   reddens naming the file and the glob that matched it.
4. No showcase story carries a `play` function or an interaction test, and no npm script or
   configuration names a Storybook addon; a mutant adding a `play` function, an interaction test or
   a Storybook import to a story reddens naming the file and the token it added.
5. The closed concurrency edge E14 is stated rather than tested as a race: the configuration,
   manifests and stories are static committed text read synchronously, no Storybook server or
   addon-vitest stage is started, and no test title or assertion claims a server was started, a
   story rendered or the panel driven.
6. Every mutant is applied to an in-memory copy (the tree is never written), every empty or
   comment-only search space is refused by name, the suite imports the pure readers of
   `scripts/showcase-stories-readers.mjs`, and its last test proves every real file it read
   byte-identical by sha256.
7. `scripts/gate-integrity.test.mjs` carries a `SUITE_DIFF_REASONS` row for
   `scripts/showcase-test-chain.test.mjs` appended after its last block so no cited line above moves;
   the Verify runs the suite, `npm run check` and ends with `npx prettier --check` on every touched
   file; the Log records the stages and globs examined, the match count, the named mutants and that
   no manifest, configuration, story or record was changed.

## Verify

```bash
node --test scripts/showcase-test-chain.test.mjs && npm run check && npx prettier --check scripts/showcase-test-chain.test.mjs scripts/gate-integrity.test.mjs
```

## Log

- pending — sliced by the planner at M080's plan gate. This Log records the chain stages and globs examined, the six story files each glob was applied to, the zero match reading, the named runner, script, glob and play mutants, the suite's green result and that no manifest, configuration, story or record was changed.
- 2026-12-16: task reset to pending — plan-files named six head-pinned records undeclared by T004 (research/raw/m078-ds-story-inputs.json, m078-verdict-claims.json, m077-story-explain-inputs.json, m076-story-gap-inputs.json, m059-record-shapes.json and m055-record-shapes.json, written by armed writer suites T004 declares and read by scripts/showcase-stories-inputs.test.mjs) and land refuses a declared recording whose capture.head is not the landing head, so this task declares the one reader suite scripts/showcase-stories-inputs.test.mjs instead and exempts the six records in this Log, touching no record
