# Patch Findings

<!-- Written by final review when it blocks and consumed by patch planning. -->

Reviewed HEAD: 2c8b725b0f538a847cf8e91b154a37f83d9c394f
State: ship/blocked

## Findings

<!-- Copy only evidenced, selected findings. Keep IDs contiguous and ordered. -->
### P001 — project Verify failed in the verify sidecar: the profile guard suite requires the gitignored shared instance root to pre-exist

- **Source**: `.project/review/final-gap-1.md`
- **Locator**: Risk: project Verify
- **Evidence**: Project Verify failed at the reviewed commit.
- **Fix direction**: Resolve the recorded command failure before shipping.

<!-- Diagnosis recorded for patch planning (measured at 2c8b725b0f538a847cf8e91b154a37f83d9c394f):
     the project Verify is `node scripts/ensure-sidecar-deps.mjs && npx nx run
     angular-ai-devtools:build-extension && npm run check && npm test` and it passes in the
     primary checkout, where the gitignored shared instance root
     `.commandcode/worktrees/.browsers` exists. `workflow_run.py prepare-final` runs it in
     the clean verify sidecar `gsd-path-verify/project-verify`, which is a fresh checkout
     under the same ignored area's sibling and carries no `.commandcode` directory, so
     `scripts/extension-profile-guard.test.mjs:903-905` fails on its own precondition:
     "SC3 mutant (E8): a profile handed through a junction into the shared instance root is
     refused by its resolved target before launch" asserts
     `existsSync(join(ROOT, '.commandcode', 'worktrees', '.browsers'))` and fails with
     "the shared artifact layout <path> must exist in this checkout for the junction to
     resolve into it". The refusal under test is layout-independent: the profile path is
     handed through a junction whose target only needs a resolved path carrying a
     `.browsers` segment, and the test's own tail at :974-977 only pins that the directory
     it did NOT create survives the junction removal. The exact stdout and stderr are in
     `.project/build/verify-ledger.jsonl` at this commit. -->
