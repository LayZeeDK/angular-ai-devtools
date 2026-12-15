# Review — wave 4, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 971843d209c80072a1ecc06f4d7dc2a6e1fcba52

## T004 — Add the declaration mutants and write this milestone's claims census: pass

- ✅ `M073_CAPTURE=1 node --test scripts/m073-verdict-claims.test.mjs && npx nx run angular-ai-devtools:test && npx prettier --check scripts/m073-verdict-claims.test.mjs scripts/panel-harness-declaration.test.mjs scripts/gate-integrity.test.mjs research/raw/m073-verdict-claims.json scripts/recordings.json` passed at c531118e (verify ledger)
- ✅ Landed as `dc5dd1f80091948fb427f48abf6bf0bfdeb5787e` ("T004: Add the declaration mutants and write this milestone's claims census"), classified proven-landed with no reasons by `build_state.py verify-landed` at HEAD 971843d209c80072a1ecc06f4d7dc2a6e1fcba52.
- ✅ `.project/build/verify-T004.log:36-41` — the declaration mutants redden: a second verbatim copy of the constant names both copies, a citation one line off names the file and line, a claim dropping the suite the plan maps its edge to names the criterion and both suites, and a plan held-out row deleted in a scratch copy names the edge it lost; the duplicate and emptied declaration mutants of the guard are exercised at `.project/build/verify-T002.log:105` and `:107` (E7 duplicate reddens naming both copies; E8 emptied reddens naming the emptiness — "carries exactly two rows and neither is empty").
- ✅ `.project/build/verify-T004.log:1-13` — the census was captured armed and is idempotent: armed idempotence 51405 characters, sha256 bc82cd550760a991d6bd414d464f5d1dc01cfd07e813a199b13fbac4a42854e8 before and after the second run; `research/raw/m073-verdict-claims.json` is exactly what this head derives — 3 claims and 8 edge claims over 4 suites, captured at c531118e8547b75c339f9994dfcf5f8f2edaa362, and 7 pins hold the committed record at once.
- ✅ `.project/build/verify-T004.log:14-17` — the census's own mutants force it to quote the intent character for character (SC1 reworded reddens naming the claim and the field), to cite lines that declare the tests they name, to cite the suite the plan maps each edge to, and to refuse a deleted plan row.
- ✅ `.project/build/verify-T004.log:45-52` — the census suite closed 16 tests, 0 fail, and the record's ruling (research/raw/m073-verdict-claims.json group `ruling`) rules `required: 0` driver rows with reasons naming why each criterion is a claim about the panel's own files rather than a page reading.
- ✅ `.project/build/verify-T004.log:142-143` — the app's own vitest run closed 43 files, 469 tests, 0 fail with the census suite in the same project, so the census was written and read inside the run it polices.

## Intent coverage

### SC3 — The harness list is one declaration, read by the suite rather than restated: one source constant naming each harness, the component it drives and the HAR claim it carries, with every other reader — the suite, the documents — reading that constant. A mutant that duplicates the declaration — a second constant, a second table, or the suite spelling the two claims itself — reddens naming both copies, and a declaration carrying zero harnesses reddens naming the emptiness rather than passing as agreement.: pass

- ✅ T004's mutant half: the duplicate-declaration mutant (the constant copied verbatim into a second file) reddens naming both paths, and the emptied-declaration mutant reddens naming the emptiness — the two guard rows are `.project/build/verify-T002.log:105` ("declares PANEL_HARNESSES exactly once (E7: duplicate-declaration mutant)") and `:107` ("carries exactly two rows and neither is empty (E8: emptied-declaration mutant)"), and T004's verify re-ran the guard suite over the same mutants (`.project/build/verify-T004.log:157-161` prettier and the same suite list in the ledger row).
- ✅ The plan's held-out mapping rows E7 and E8 are held by `scripts/panel-harness-declaration.test.mjs` (plan `## Held-out checks`), and the census cites that suite for both edges of SC3: `research/raw/m073-verdict-claims.json` groups `quotes.edges` maps E7 and E8 to `scripts/panel-harness-declaration.test.mjs` (`.project/build/verify-T004.log:9` shows SC3 with edges E7, E8 and 504 characters of criterion text).
- ✅ The census is written and read inside the app's own run (`.project/build/verify-T004.log:142-143`, 43 files / 469 tests, 0 fail), so a later hand edit of the declaration reddens the same run that ships it.
