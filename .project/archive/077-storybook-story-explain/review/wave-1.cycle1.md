# Review — wave 1, cycle 1

Cycle: 1
Depth: full
Wave verdict: pass
Tasks reviewed: 1
Reviewed HEAD: 41d907a77a5502c37e6ec817b18e9b96063bc16b

## T001 — Measure the recorded story index and the pins a new lazy route touches: pass

- ✅ `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs && node --test scripts/story-explain-inputs.test.mjs scripts/recordings-manifest.test.mjs && npm run check && npx prettier --check scripts/story-explain-inputs.test.mjs research/raw/m077-story-explain-inputs.json scripts/recordings.json scripts/gate-integrity.test.mjs` passed at 07e55c23 (verify ledger)

- ✅ `node --test scripts/story-explain-inputs.test.mjs` passes at review head 41d907a7 (14 tests, 14 pass, 0 fail) and the published record `research/raw/m077-story-explain-inputs.json` is 5486 bytes sha256 `e09361aa95935ee1120328a147ce97e4138f5531dfef234e2d09cda95a8be701`, with its capture block at `research/raw/m077-story-explain-inputs.json:6-13` naming `M077_CAPTURE=1 node --test scripts/story-explain-inputs.test.mjs`, `capture.head` `07e55c233c9d5c9ce69589a8a521271bd4e9150e` and the unarmed check; the only write sits behind the armed gate in `captureRecord` at `scripts/story-explain-inputs.test.mjs:665-698`, the default run hashes the record the same before and after at `:1182-1196`, and the suite refuses a candidate that is not the fixed point of its own default derivation at `:682-689`.

- ✅ Story index facts: `research/raw/m077-story-explain-inputs.json:17-35` carries the three M075 `fixture.storyIndex` entries verbatim — `storybook-fixture--default` and `storybook-fixture--labeled` sharing `Storybook Fixture — café <b>bold</b>`, and `example--default` carrying the odd title `storybook-fixture--labeled` — with derived components `storybook-fixture`, `storybook-fixture`, `example` and derived variants `default`, `labeled`, `default`; `:37-45` records `entryKeys` `["id","title"]` and `absentFields` `["args","argTypes","variants"]`; `:47-112` carries the per-id yields with variant rows in the index's own order and `variantCount` 2, 2 and 1 at `:71`, `:92` and `:109`, and `argsAbsence` `no-declared-args` at `:51`, `:72`, `:93` and `:110`.

- ✅ The measured pins are re-measured from the tree and recorded at `research/raw/m077-story-explain-inputs.json:114-155`: 40 panel surfaces, 40 loader keys, 10 written route literals, 50 ordered paths, 204 digest rows, 31 copy-record surfaces with 213 sentences compared (`:115-121`), bundle `M077` with a 68.41 kB declared move over the 535.44 kB baseline and a 603.85 kB ceiling (`:122-127`), 35 recordings rows beside this record's own row (`:128`), 0 `.stories.*` files (`:129`), 0 Storybook package mentions (`:130-138`), 3 content-script declarations with 0 carrying `all_frames` (`:139-142`), and the story-explain grep at exit 0 with 852 matches (`:143-154`).

- ✅ The suite's mutants each redden naming the value that moved (`scripts/story-explain-inputs.test.mjs:1198-1560`): a changed derived component name at `:1199`, a changed derived variant name at `:1233`, a changed variant count at `:1260`, a dropped story entry at `:1292`, a title-derived, substring and case-folded derivation at `:1318`, and a mutant of each measured pin reported against the tree's own reading at `:1375`.

- ✅ The recordings manifest row for `research/raw/m077-story-explain-inputs.json` sits at `scripts/recordings.json:172-176` naming `scripts/story-explain-inputs.test.mjs` and `M077_CAPTURE=1` beside all earlier rows (36 rows in the file, none dropped), the census reason row sits at `scripts/gate-integrity.test.mjs:6261` appended after the last block, and `node --test scripts/recordings-manifest.test.mjs` passes at review head 41d907a7 (9 tests, 9 pass, 0 fail).

- ✅ T001 touched no product source under `extension/` or the panel's non-spec sources and installed nothing; its Log records the before state (record absent), the captured head `07e55c23`, the derived names and counts above, and the manifest row landed beside the 34 earlier rows.

## Intent coverage
