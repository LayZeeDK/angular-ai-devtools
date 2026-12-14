# Review — wave 7, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 85deed91dff0543b9dca44d0567ba75f9ea54d5e

## T007 — Re-capture the teardown map after the census, then run the project verify: pass

- ✅ `.project/build/verify-T007.log:1` reads `head: 4b408b248d070f51b78a6e873430dde3504e7722` and the same run ends with `held-out corpus: 22 suite(s), 22 passed, 0 failed — 85 test(s), 85 passed (14m 22s)` at `:5495`; `.project/build/verify-ledger.jsonl:7` records the task's command `pass` at that head.
- ✅ `git show --stat 5ae93c7b` is the map and nothing else: `research/raw/m059-record-shapes.json | 8 ++++----` plus the task's Log line — no suite, no manifest row, no other record, which is AC3's "only the moved citation, its byte count and the head" read from the landing.
- ✅ The citation is the line its own number names: `research/raw/m059-record-shapes.json:521-522` states `"path": "research/raw/m044-gate-shapes.json"` with `"line": 3607`, and `research/raw/m044-gate-shapes.json:3607` reads `"reason": "edited here rather than renamed: M059 T006 added the four artefacts this milestone itself adds to the suite exclusion list - its own source, the record, extension/teardown-leak.js and scripts/teardown-leak.tes...`, which is the text the record quotes.
- ✅ The default run re-resolves every citation at this head: `node --test scripts/teardown-leak-shapes.test.mjs` exits 0 inside the four-file run (`tests 75`, `suites 7`, `pass 75`, `fail 0`), printing `✔ every citation is the line its own number names, found by searching the file it quotes` and `ℹ 12 section(s) re-derived, 37 citation(s), 0 NG0205 produced`.
- ✅ The project verify at the reviewed head exits 0 with the plan's command character for character: `.project/build/verify-ledger.jsonl:8` records `exit_code: 0` for `node scripts/ensure-sidecar-deps.mjs && npx nx run angular-ai-devtools:build-extension && npm run check && npm test` at `85deed91dff0543b9dca44d0567ba75f9ea54d5e`.

## Intent coverage

### SC4 — The census is re-derived last, after every suite edit, and its default run is green.: pass

- ✅ The map is re-captured after the census, not before: T004's re-derivation landed at `4b408b24` and the map's citation moved to 3607 in the landing after it (`5ae93c7b`), and the map states its own measured head at `research/raw/m059-record-shapes.json:8` as `4b408b248d070f51b78a6e873430dde3504e7722` — the tree the census left. The suite holds that head to being an ancestor of this checkout's HEAD at run time (`scripts/teardown-leak-shapes.test.mjs:2153-2183`), and that assertion is green in the run above, so the head the map names is not a head this checkout lacks.
- ✅ The default run at the head where every record is current is green, and that head is where the project verify ran: the teardown run above passes at `85deed91`, and `.project/build/verify-ledger.jsonl:8` records the full chain exit 0 at the same head with the held-out corpus 22 of 22 (`:5495`). A census re-derived before the last landing that changes what a suite counts would redden here, and it does not.
