# Review — wave 5, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 971843d209c80072a1ecc06f4d7dc2a6e1fcba52

## T005 — Re-derive the two gate records, then run the project verify: pass

- ✅ `node --test scripts/gate-integrity.test.mjs scripts/gate-stability-record.test.mjs && node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test` passed at 1d38bc73 (verify ledger)
- ✅ Landed as `306952a86992b807502c0dc4b6baaa3b68cb1855` ("T005: Re-derive the two gate records, then run the project verify"), classified proven-landed with no reasons by `build_state.py verify-landed` at HEAD 971843d209c80072a1ecc06f4d7dc2a6e1fcba52.
- ✅ `.project/build/verify-T005.log:3-5` and `:220-221` — the two gate records are byte-stable on re-derivation: `research/raw/m044-gate-shapes.json` (267562 bytes, sha256 867273721e0f46bed5212fb72f71112d723f20434897df1a5b4d0006bdd0691c) is identical at load and after the run, and `research/raw/m056-gate-stability.json` (6567 bytes, sha256 e0161c906d1ec5afb41bb62af771ca07617e56198ecd1c81e6e6833a62ad8b42) likewise, with the armed commands recorded beside them.
- ✅ `.project/build/verify-T005.log:2520-2526` — the budget reading after the rebuild: "measured initial total 603.71 kB (603713 B over 10 eager files) against the 535.44 kB baseline", the 520kb warning and 1mb error kept (`:2520`), so the ceiling stays 603.72 kB and `MILESTONE_BUDGET_MOVE` did not move; the build's own warning states the same total (`:5875`).
- ✅ `.project/build/verify-T005.log:5835-5842` — the app's own vitest project closed 43 files, 469 tests, 0 fail; `.project/build/verify-T005.log:5849-5872` — the held-out corpus ran 22 suites, 22 passed, 0 failed, 85 tests, 17m 5s, including M023's four harness fixture suites (`:5859-5862`).
- ✅ `.project/build/verify-T005.log:5323-5326`, `:5409-5412` and `:5738-5741` — the remaining npm-test legs closed 2487, 60 and 320 tests with 0 fail each, so the project verify's four legs plus the held-out corpus total 3,421 tests, 0 fail at head 1d38bc73e575485b1b3755affe8d22806857b7ad (`:1`).
- ✅ `.project/build/verify-T005.log:160-162` and the gate stages through `:5894-5897` — gate-integrity archive-paths and fix-record stages passed 0 findings, and `npm run check` closed green, so the verify ran with every record it reads current.

## Intent coverage

T005 owns no success criterion: the plan's `## Intent coverage` table assigns SC1 to T002 and T003, SC2 to T003 and SC3 to T002 and T004, and the plan states T005 "re-derives the records the milestone staled and runs the project verify — neither changes a criterion's truth, so neither is an owner" — this wave's coverage is recorded in the wave-2, wave-3 and wave-4 reviews where those owners are reviewed.
