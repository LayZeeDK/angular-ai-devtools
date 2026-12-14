# INTENT — M071 recordings-manifest-truth

Lane: standard · Milestone: recordings-manifest-truth (M071) · Branch: gsd-path/M071
Review panel: off
Finding skeptics: off
Surfaces: panel

## Goal

Make `scripts/recordings.json` say the truth in every row: the suite a
row names is the suite whose armed run writes that record, and every
capture-backed record under `research/raw/` has a row naming it.

## Verification target

The manifest itself, read as data. Every criterion below is decided by
reading `scripts/recordings.json`, the suite each row names, and the
records on disk — no browser and no portal is involved, because the
claim is about bookkeeping rather than about a rendered surface. Where
a criterion needs the panel it reuses the surface the shipped
milestones already verify.

## Corrections

- C1 2026-12-14: measured before writing any criterion, and the
  entry's sentence survives it. The m055 row names
  `scripts/guard-record-shapes.test.mjs`, which mentions
  `m055-record-shapes` zero times, while
  `scripts/tutor-record-shapes.test.mjs` mentions it four times. The
  manifest holds eight rows. So the defect the entry describes is real
  and is exactly one row wide, rather than a general doubt about the
  manifest.

## Success criteria

1. A row naming a suite that does not write its record reddens with all
   three sides named: the row, the suite the record's capture arm runs,
   and the fact that the named suite never mentions the record.
2. The m068 row is asserted present and passing, so a stub or empty
   manifest cannot pass vacuously.
3. `m057-record-shapes.json` is produced by an armed run, and a second
   armed run moves no byte; a mutant that makes the derivation
   non-deterministic reddens naming the field that moved.
4. The census is re-derived last, after every suite edit, and its
   default run is green.

## Edge coverage

| Edge | Criterion | Category | Disposition | Detail |
| --- | --- | --- | --- | --- |
| E1 | SC1 | boundary | criterion SC1 | A row and the suite it names are two records of one fact; the assertion reads both and reddens when they disagree, naming the row and the suite whose arm actually writes the record. |
| E2 | SC2 | empty | criterion SC2 | An absent or empty manifest is the degenerate case; the m068 row is asserted present and passing so that absence cannot read as agreement. |
| E3 | SC3 | ordering | criterion SC3 | The armed writer runs twice in order and the bytes are compared, so a derivation that depends on time, order or a path reddens rather than settling. |
| E4 | SC4 | ordering | criterion SC4 | The census is re-derived after the last edit that changes what a suite counts, because deriving it earlier would record a tree that no longer exists. |

## Prohibitions

| Prohibition | Criterion | Must not | Disposition | Detail |
| --- | --- | --- | --- | --- |
| N1 | SC1 | widen the manifest to records that no armed capture writes | criterion SC1 | That would make the reverse assertion vacuous, and a vacuous reverse assertion is the one failure this milestone cannot detect about itself. |
| N2 | SC3 | edit a record by hand | criterion SC3 | A record is written only by its own armed command; a hand edit is indistinguishable from a re-derivation that happened to agree. |
| N3 | SC1 | relax a suite to accommodate a wrong row | criterion SC1 | The row is what changes; a suite that stops noticing a wrong row has stopped doing its job. |
| N4 | SC2 | treat the manifest's own row set as the universe | criterion SC2 | The reverse direction is asserted over the records on disk, not over the rows that happen to exist. |
| N5 | SC4 | re-derive the census before the last landing that changes what a suite counts | criterion SC4 | A census derived early records a tree that no longer exists, and its default run would then pass against a stale count. |

## Constraints

- `scripts/recordings.json` is data read by suites; a row is corrected
  by editing the manifest, and a record is corrected only by its armed
  writer.
- Every suite this milestone adds or changes owes the census its
  `SUITE_DIFF_REASONS` row in the same task.
- Every suite that enumerates the manifest's rows is declared in the
  task that changes the manifest.
- An armed capture is opt-in and read-only by default: the unarmed run
  must never write a record.
- The project verify is the last task, after the last landing that
  changes what a record counts.

## Open questions

- [RESEARCH] Which rows, beyond m055, name a suite that does not write
  their record? The measurement above proved one row; it did not prove
  the other seven.
- [RESEARCH] Which records under `research/raw/` carry an armed capture
  command and have no row at all?
- [RESEARCH] How does each suite's capture arm identify its record — a
  literal path, a constant, or a computed name?
- [RESEARCH] What does `m057-record-shapes.json` derive from, and is
  that derivation already deterministic?
