# Review — wave 9, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 6b91019ebe922ed72fffcb17350aae5a929cea41

## T009 — Re-derive the shape records this milestone's suites and records stale: pass

- ✅ `M044_CAPTURE=1 node --test scripts/gate-integrity.test.mjs && M059_CAPTURE=1 node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs && M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs && node --experimental-strip-types --test scripts/gate-integrity.test.mjs scripts/teardown-leak.test.mjs && npm run check && npx prettier --check research/raw/m044-gate-shapes.json research/raw/m059-record-shapes.json research/raw/m055-record-shapes.json scripts/gate-integrity.test.mjs scripts/teardown-leak-shapes.test.mjs scripts/tutor-record-shapes.test.mjs` passed at 0d155fef (verify ledger)

- ✅ `research/raw/m044-gate-shapes.json` at review head is 345233 bytes sha256 `eb2fbe682b4fdeac68cf57b5b35d125dd9c6dfdc061ed7ccb92830932ffc2f93`, with `capture.at` `2026-12-16T08:02:05.411Z` at `research/raw/m044-gate-shapes.json:4568`; its archive-reference counts read `filesExamined` 461 at `:11`, `suitesExamined` 247 at `:12`, `examined` 245 at `:13` and the classes 24 / 29 / 192 at `:27-30`; its suite diff at `:4468-4475` reads 277 examined, 129 differing (21 edited, 108 added), 198 removed assertion lines, 198 re-cut and 0 dropped; its whole-tree reading at `:4479-4494` carries 277 suites (scripts 186, extension 11, apps 50, src 2, skills 28), 3720 tests, 521 describes and 4241 declarations. T009's Log records the re-derivation from `28d468b0…` (324745 bytes) to `5f19d2ca…` (345233 bytes) with a second armed run moving no byte, and six M078 suites present in the diff; `node --test scripts/gate-integrity.test.mjs` passes at review head 6b91019e (40 tests, 40 pass, 0 fail).

- ✅ `research/raw/m059-record-shapes.json` at review head is 59302 bytes sha256 `0400a789e33cef223d9c86d20a9698bd74751ed984c81ac10dc7d4e5ad2b59ad`, with `head` `0d155fefe0461775039e8da2ef79be2c9a747425` at `research/raw/m059-record-shapes.json:8` and `capture.head` the same at `:1017`; its verdict at `:7` states 54 extension modules, 203 suites and 188 records, its records list starts at `:29` and its citations at `:750`; T009's Log records the re-derivation from `7e4c395b…` to `0400a789…` with a second armed run moving no byte and its M044 citation resolving, and `node --experimental-strip-types --test scripts/teardown-leak-shapes.test.mjs` passes at review head 6b91019e (13 tests, 13 pass, 0 fail).

- ✅ `research/raw/m055-record-shapes.json` at review head is 309690 bytes sha256 `43e15f7c0b84b858bf2a5a34e8c11bde2ca47baff35274b78c01faf55165c303`, with `head` `0d155fefe0461775039e8da2ef79be2c9a747425` at `research/raw/m055-record-shapes.json:7` and `capture.head` the same at `:16`; its inventory carries `verdictClaims.count` 38 at `:28`, `surface.count` 9 at `:71` and `claims` 172 at `:139`, and its artefact-path table at `:4492-4524` reads 60 claims carrying the field in 16 records, 24 distinct paths, 60 resolved and 0 unresolved at `:4523-4524`; T009's Log records the re-derivation from `4e1ac190…` to `43e15f7c…` with a second armed run moving no byte, and `node --test scripts/tutor-record-shapes.test.mjs` passes at review head 6b91019e (19 tests, 19 pass, 0 fail).

- ✅ None of the three records was hand-edited: each was re-derived by its own armed writer in dependency order — M044 first, then M059 because it cites M044 lines, then M055 because it maps every record on disk — with the suite rows for this milestone's new suites sitting at `scripts/gate-integrity.test.mjs:6310-6362`; T009's Log states plainly that `scripts/ds-story-inputs.test.mjs` was red at its base because `scripts/recordings.json` gained the M078 row in T007 (outside T009's files) and that the story-explain fixture record went stale again for T010 to re-derive, neither of which is edited by T009.

## Intent coverage
