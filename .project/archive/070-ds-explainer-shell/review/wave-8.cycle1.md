# Review — wave 8, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 36b032e6bfcfb7f1696d2397dbb97552b9acf08b

## T008 — Cure the three residual reds without weakening a single pin: pass

- ✅ `node --test scripts/gate-integrity.test.mjs scripts/navigation-blocking.test.mjs scripts/m069-verdict-claims.test.mjs` passed at 00779f81 (verify ledger)

## Intent coverage

### SC1 — All six surfaces render their answer through one shell, and a mutant that reintroduces a local answer block in any one of them reddens naming that surface.: pass

- ✅ Re-derived `research/raw/m044-gate-shapes.json` with its armed command `set "M044_CAPTURE=1"&& node --experimental-strip-types --test "scripts/gate-integrity.test.mjs"` (`.project/build/verify-T008.log:5`) — 246,044 bytes, sha256 fe61798c… byte-identical at load and after the run (log:3-4), and the recording "still re-derives from the tree, the range and the stream this head carries" (log:7).

### SC2 — Each surface's answer block and explain affordance are identical to the record taken before the move, asserted against a recording this milestone writes, with the two component specs left unedited.: pass

- ✅ `research/raw/m070-verdict-claims.json` is a read at 00779f81 — 19,925 bytes, sha256 26ec9796… at load and after the run (`.project/build/verify-T008.log:236`), owned by `scripts/m067-verdict-claims.test.mjs` (M067_CAPTURE) (log:237), ruling all four criteria with citations to `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` and `scripts/answer-block.test.mjs` (log:238).
- ✅ `scripts/m069-verdict-claims.test.mjs` stands down unarmed and still refuses armed: `.project/build/verify-T008.log:204` records the skipped suite "scripts/m069-verdict-claims.test.mjs is M069's census and the bound branch names M070: this suite stands down rather than read M070's record with M069's proof table … An armed run of this suite on this branch is refused rather than stood down: it would write M069's record from another milestone's documents"; the refusal lives in `refuseUnlessOwn` at `scripts/m069-verdict-claims.test.mjs:681`, and the three-suite Verify still passed 67/67 (log:300-303).

### SC4 — The shell carries no picker and no chain of its own, and a mutant that gives it either reddens naming the surface whose own picker it would replace.: pass

- ✅ `scripts/navigation-blocking.test.mjs:4073` plants the dropped-row mutant on `edges[edges.length - 1]` — the intent's last edge, E4 — not the literal `E5` the comment at `:4065` rules out ("M070's declares E1..E4, so an `E5` written here would be a row M070's plan never"), and its message reads "the dropped-row mutant changes the plan it was planted on: it drops E4, the last edge the intent declares" (`:4103`).
- ✅ The mutant reddens on the committed plan: the mapping read at 00779f81 is ".project/plan/PLAN.md maps E1 -> apps/…/explainer-answer-record.spec.ts, E2 -> …, E3 -> scripts/answer-block.test.mjs, E4 -> scripts/answer-block.test.mjs (0 held-out row(s)); 4 edge row(s) read as five columns" (`.project/build/verify-T008.log:240`), the deleted-E4-row case is planted at log:241, and the ✔ reads "reads the plan's held-out rows in the form this plan writes, and reddens on a dropped row, a moved task or an absent suite" (log:294).
