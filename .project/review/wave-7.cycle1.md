# Review — wave 7, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 36b032e6bfcfb7f1696d2397dbb97552b9acf08b

## T007 — Re-derive the three recordings and read the edge table from the plan: pass

- ✅ `node --test scripts/m067-verdict-claims.test.mjs scripts/guard-verdict-claims.test.mjs scripts/outlet-verdict-claims.test.mjs scripts/teardown-leak-shapes.test.mjs scripts/panel-bundle-budget.test.mjs scripts/image-budget.test.mjs` passed at 805601e2 (verify ledger)

## Intent coverage

### SC2 — Each surface's answer block and explain affordance are identical to the record taken before the move, asserted against a recording this milestone writes, with the two component specs left unedited.: pass

- ✅ Wrote `research/raw/m070-verdict-claims.json` by arming the m067 census with M070 bound — `set "M067_CAPTURE=1"&& node --test scripts/m067-verdict-claims.test.mjs` — and a default run is a read: "is a read: a default run hashes the record the same before and after" (`.project/build/verify-T007.log:69`); the committed file is 19,925 characters, sha256 26ec9796… (log:3), held by "6 pins … at once" with "one write behind M067_CAPTURE, deriving through the recorded document and the pin" (log:62-63).
- ✅ Re-derived `research/raw/m059-record-shapes.json` by its own armed command rather than by editing it — sha256 1f5b2d50… unchanged across the run (`.project/build/verify-T007.log:164-166`) — and its mutant drill reddens naming the field that moved: "mutant a-digest-code-the-file-does-not-carry … digest.entry.code: \"NG9999\" -> \"NG0205\"" (log:154).

### SC3 — The shell has exactly one definition; a mutant that adds a second reddens naming both files.: pass

- ✅ `research/raw/m070-verdict-claims.json` quotes SC3 verbatim and cites `scripts/answer-block.test.mjs` for the test "declares the selector, the two inputs, the host rule and the paragraph exactly" (`.project/build/verify-T007.log:5`), and refuses a claim whose test no suite declares — "SC1 cites apps/…/explainer-answer-record.spec.ts for the test \"a test no suite in this checkout declares\", and that suite declares no such test at this head" (log:8).

### SC4 — The shell carries no picker and no chain of its own, and a mutant that gives it either reddens naming the surface whose own picker it would replace.: pass

- ✅ `planEdgeMapping` added at `scripts/verdict-claims-intent.mjs:532`; both claims suites in T007's Verify command ran the edge-mapping mutant — "E4 deleted from a scratch plan -> the plan M070 binds maps [\"E4\"] to no suite" (`.project/build/verify-T007.log:10`, `:93`) — and the mapping read "reddens naming the edge a mapping row was deleted for, and reads the committed plan" (log:107).
- ✅ The two budget ceilings moved with the growth stated in their comments: `scripts/panel-bundle-budget.test.mjs:109-120` declares `MILESTONE_BUDGET_MOVE` = M070, costKb 3.66, reason "the total moved from 538.25 kB to 539.10 kB … 539,098 B of the 539,100 B the ceiling allows", and its suite passed "a budget move is declared with its milestone and its measured cost" (`.project/build/verify-T007.log:118`); `scripts/image-budget.test.mjs:116` reads the ceiling as "535.44 kB measured + M070's declared move" (log:33).
