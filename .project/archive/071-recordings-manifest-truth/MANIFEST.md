# Archive — 071-recordings-manifest-truth

Milestone: recordings-manifest-truth
Shipped: 2026-12-14
Final verdict: all criteria met; project verify passed
Waves: 7  Tasks: 7 done / 7 total  Review cycles used: 1/1/1/1/1/1/1
Carried forward: 47 DOCS-AUDIT ruling(s)

## Success criteria at ship

| Criterion | Verdict | Evidence |
|-----------|---------|----------|
| A row naming a suite that does not write its record reddens with all three sides named: the row, the suite the record's capture arm runs, and the fact that the named suite never mentions the record. | met | scripts/recordings-manifest.test.mjs:79-88 (the three-side failure text), scripts/recordings.json:18-21 (the corrected m055 row, E1's pair read as data), .project/review/final-gap-1.md (Risk: project Verify, Gap verdict: pass) |
| The m068 row is asserted present and passing, so a stub or empty manifest cannot pass vacuously. | met | scripts/recordings-manifest.test.mjs:159-174 (validateManifest: empty refusal, m068 present + passing), scripts/recordings-manifest.test.mjs:182-192 (the two dedicated stub mutants), .project/review/final-gap-1.md (Risk: project Verify, Gap verdict: pass) |
| `m057-record-shapes.json` is produced by an armed run, and a second armed run moves no byte; a mutant that makes the derivation non-deterministic reddens naming the field that moved. | met | scripts/tutor-signals-shapes.test.mjs:874-890 (the armed writer and its once-only capture block), research/raw/m057-record-shapes.json (the capture block the armed run wrote), .project/build/verify-ledger.jsonl entry 3 (T003 verify pass at this command) |
| The census is re-derived last, after every suite edit, and its default run is green. | met | .project/build/verify-ledger.jsonl entries 6, 7 and 8 (T004, T007 and the project verify, each pass at this chain), .project/plan/PLAN.md:27-37 (the slicing that orders T006 before T004 and the census over the tree it leaves), scripts/gate-integrity.test.mjs (the census suite the default run exercises) |

## Contents

- build/verify-T001.log
- build/verify-T002.log
- build/verify-T003.log
- build/verify-T004.log
- build/verify-T005.log
- build/verify-T006.log
- build/verify-T007.log
- build/verify-ledger.jsonl
- intent/INTENT.md
- plan/PLAN.md
- plan/build-recovery-a3b866c1eea38db39cc00d49f15fce4f15b2045c/review/VERIFICATION.json
- plan/build-recovery-c4efe0494eab430ad092179b4e35cb29737af68b/review/VERIFICATION.json
- research/DOCS-AUDIT.md
- research/INSPECT-DELTA.md
- research/SYNTHESIS.md
- review/FINAL.md
- review/VERIFICATION.json
- review/final-gap-1.md
- review/wave-1.cycle1.md
- review/wave-2.cycle1.md
- review/wave-3.cycle1.md
- review/wave-4.cycle1.md
- review/wave-5.cycle1.md
- review/wave-6.cycle1.md
- review/wave-7.cycle1.md
- tasks/T001-measure-which-suite-writes-each-record-and-which-records-carry-an-armed-capture-with-no-row.md
- tasks/T002-assert-every-rows-four-sides-and-correct-the-m055-row.md
- tasks/T003-assert-the-reverse-over-the-records-on-disk-and-give-m057-its-armed-writer.md
- tasks/T004-re-derive-the-census-after-the-last-suite-edit-then-the-project-verify.md
- tasks/T005-re-pin-the-verdict-claims-census-at-the-head-the-rebind-deri.md
- tasks/T006-write-the-citation-and-edge-rows-the-claims-readers-derive.md
- tasks/T007-re-capture-the-teardown-map-after-the-census-then-run-the-project-verify.md

## Notes

- none
