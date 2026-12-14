# M071 manifest measurement

Head measured: `baf5ac6409137f6216a7553d865cf2e2c054c098` (branch `gsd-path/M071`). Read-only: no manifest, suite, record, or `.project/` artifact was changed. `scripts/recordings.json` is byte-identical (verified by `git diff --quiet -- scripts/recordings.json`).

## Predicate

A manifest row `R = (recording, suite, arm)` is **true** iff all four sides hold:

1. **Row side** — `scripts/recordings.json` contains a row whose `recording` equals the record path.
2. **Suite path side** — `suite` resolves to an existing file.
3. **Record-named side** — that suite's source contains the record's file name (a literal text occurrence of the recording's basename).
4. **Arm side** — that suite's source contains the row's `arm` environment name (e.g. `M044_CAPTURE`), and the record's own `capture.command` names that same suite and that same arm.

Equivalently, "the suite writes the record" = (suite exists) AND (suite source mentions the record's file name) AND (suite source reads the row's arm) AND (record's own command names that suite and that arm). This is a text search a suite can run: a literal path plus an environment variable, no computed name. It is the predicate later tasks assert.

Reverse join (record joins the manifest) requires: the record states an arm of its own milestone (`*_CAPTURE=1` whose prefix matches the record's own `mNNN`), names a file that exists, that file names the record back, and that file reads that arm.

## Rows

Mentions counts are `grep -c` over the named suite's source for the record basename; arm presence is `grep -c` for the arm's environment name.

| Row | Recording                               | Named suite                                                        | Mentions of record | Reads arm | Actual writer (file that names record back and reads arm)                 | Verdict  |
| --- | --------------------------------------- | ------------------------------------------------------------------ | ------------------ | --------- | ------------------------------------------------------------------------- | -------- |
| 1   | `research/raw/m044-gate-shapes.json`    | `scripts/gate-integrity.test.mjs`                                  | 9                  | yes (6)   | `scripts/gate-integrity.test.mjs`                                         | agree    |
| 2   | `research/raw/m056-gate-stability.json` | `scripts/gate-stability-record.test.mjs`                           | 2                  | yes (8)   | `scripts/gate-stability-record.test.mjs`                                  | agree    |
| 3   | `research/raw/m064-verdict-claims.json` | `scripts/chunk-failure-claims.test.mjs`                            | 1                  | yes (3)   | `scripts/chunk-failure-claims.test.mjs`                                   | agree    |
| 4   | `research/raw/m055-record-shapes.json`  | `scripts/guard-record-shapes.test.mjs`                             | 0                  | no (0)    | `scripts/tutor-record-shapes.test.mjs` (4 mentions, reads `M055_CAPTURE`) | DISAGREE |
| 5   | `research/raw/m068-head-record.json`    | `scripts/head-record.test.mjs`                                     | 2                  | yes (2)   | `scripts/head-record.test.mjs`                                            | agree    |
| 6   | `research/raw/m069-token-baseline.json` | `scripts/token-baseline.test.mjs`                                  | 2                  | yes (2)   | `scripts/token-baseline.test.mjs`                                         | agree    |
| 7   | `research/raw/m069-verdict-claims.json` | `scripts/m069-verdict-claims.test.mjs`                             | 5                  | yes (5)   | `scripts/m069-verdict-claims.test.mjs`                                    | agree    |
| 8   | `research/raw/m070-answer-blocks.json`  | `apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts` | 2                  | yes (2)   | same spec (constant `RECORD_REL`, `CAPTURE_ENV`)                          | agree    |

Non-obvious commands:

```
grep -c "m044-gate-shapes" scripts/gate-integrity.test.mjs   # 9
grep -c "M044_CAPTURE"      scripts/gate-integrity.test.mjs   # 6
grep -c "m055-record-shapes" scripts/guard-record-shapes.test.mjs  # 0
grep -c "m055-record-shapes" scripts/tutor-record-shapes.test.mjs  # 4
grep -c "M055_CAPTURE"       scripts/tutor-record-shapes.test.mjs  # (present)
grep -c "m070-answer-blocks" apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts  # 2
grep -c "M070_CAPTURE"       apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts  # 2
```

Corrected m055 row: the manifest names `scripts/guard-record-shapes.test.mjs`, which mentions `m055-record-shapes` zero times and reads no `M055_CAPTURE`; the record's own `capture.command` is `M055_CAPTURE=1 node --test scripts/tutor-record-shapes.test.mjs`, and that suite mentions the record four times. The row's suite must become `scripts/tutor-record-shapes.test.mjs` (T002's job; not changed here).

## Reverse

Own-milestone armed records found: **23**. Of those, **22 join** the manifest and **1 does not**. Plus 8 of the 22 are already rowed, leaving **14 owed** (rows to be added by later tasks). Full joinable set:

`m039-render-phase, m041-navigation, m044-gate-shapes, m045-console-panel, m055-record-shapes, m056-gate-stability, m058-record-shapes, m059-record-shapes, m062-record-shapes, m062-verdict-claims, m063-record-shapes, m063-verdict-claims, m064-import-failure, m064-portal-capture, m064-verdict-claims, m067-field-binder, m067-verdict-claims, m068-head-record, m068-verdict-claims, m069-token-baseline, m069-verdict-claims, m070-answer-blocks`.

Non-join among own-milestone armed (with reason):

| Record                     | File its command names                 | Exists | Names record back | Reads arm | Reason                                                                                                                                                                                                                                                       |
| -------------------------- | -------------------------------------- | ------ | ----------------- | --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `m044-verdict-claims.json` | `scripts/navigation-blocking.test.mjs` | yes    | no                | yes       | writer computes record path from the bound milestone (`CLAIMS_MILESTONE = boundMilestone()` → `research/raw/${...}-verdict-claims.json`), so the suite source never literally names `m044-verdict-claims`; the file is not capture-backed by a literal path. |

The three claims from the plan, verified against sources:

- **m029** — no record under `research/raw/m029-*` states a `capture.command` at all (no `*_CAPTURE=1` arm), and no source contains `M029_CAPTURE`. Its capture reader (`scripts/sanitizer-warning-capture.test.mjs`) is armed by `M029_RECORD=<path>`, not by a capture env var. So m029 is not in the armed set; the plan's "reader reads no arm" is directionally true but misstated as a join failure.
- **m044-verdict-claims** — confirmed: its command names `scripts/navigation-blocking.test.mjs`, which reads `M044_CAPTURE` but derives the record path from the bound milestone, so it does not name `m044-verdict-claims` back. Non-join reason stands.
- **m070** — corrected: its command (`set "M070_CAPTURE=1"&& npx nx run angular-ai-devtools:test --include=**/explainer-answer-record.spec.ts`) names a real file (`apps/angular-ai-devtools/src/app/explainer-answer-record.spec.ts`), which both names `m070-answer-blocks` (via `RECORD_REL`) and reads `M070_CAPTURE` (via `CAPTURE_ENV`). It joins. The plan's "names no file" is wrong — the file is named through an nx `--include` glob rather than a direct path.

Records that are armed but not of their own milestone (20 verdict-claims records generated by the same navigation-blocking suite under M044_CAPTURE, plus m070-verdict-claims under M067_CAPTURE) are excluded from the reverse census because their command's milestone prefix is not their own; they are not "capture-backed by their own command" under the stated predicate.

## Moves

Later tasks owe, from this measurement:

- T002 (and friends): correct the m055 row's suite to `scripts/tutor-record-shapes.test.mjs`.
- The 14 owed joinable records need manifest rows: `m039-render-phase, m041-navigation, m045-console-panel, m058-record-shapes, m059-record-shapes, m062-record-shapes, m062-verdict-claims, m063-record-shapes, m063-verdict-claims, m064-import-failure, m064-portal-capture, m067-field-binder, m067-verdict-claims, m068-verdict-claims`. (m044-gate-shapes, m056, m064-verdict-claims, m055, m068-head, m069-token, m069-verdict, m070 already rowed.)
- `m044-verdict-claims` cannot be added by a literal-path assertion until its writer stops computing the path from the bound milestone (or the predicate is widened — which N1 forbids). This is the one gap the milestone cannot close by editing the manifest.

## What this does not establish

- It does not prove the _runtime_ behavior of any suite (armed runs were not executed; no capture was run).
- It does not establish that counts of mentions are semantically meaningful beyond the stated predicate; a suite could mention a record in a comment without writing it. The predicate requires the arm side to corroborate.
- It does not resolve whether `research/raw/m057-record-shapes.json` is deterministically derived (open question 4); its record states no capture command of its own milestone, and no source here was found that writes it under `M057_CAPTURE`.
- It does not establish byte-identity of any record across runs; SC3/SC4 are left to the suites.
- Counts come from filesystem reads at the stated head; a later edit that changes what a suite counts will move them (N5).
  "
