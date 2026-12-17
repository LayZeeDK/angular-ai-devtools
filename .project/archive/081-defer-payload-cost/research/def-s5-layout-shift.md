# DEF-S5 — What layout-shift evidence does the page expose?

Recorded: 2026-12-17
Verdict: unresolved

## Question

The roadmap entry's gate question (`.project/ROADMAP.md:2894`, `:2898`): what layout-shift evidence the
page exposes, so M085 can report "a layout shift recorded by the page's PerformanceObserver around a
defer block load" (`.project/ROADMAP.md:2878`), name the block, the shift value and the time window,
and report cannot-tell when no shift was observed in the window (`:2880`).

## Method

Node-side reading only: search the repository for any layout-shift / `PerformanceObserver` /
`getEntriesByType` reading, read the defer record's timing fields from the installed Angular typings,
the committed SSR observation and the SSR runtime note, and read the S13 PerformanceObserver survey
and the source-map future-scope note that names the missing subject. No browser drive and no fixture
install were made.

## Commands and output

```
$ git grep -in 'PerformanceObserver\|getEntriesByType\|layout-shift\|layoutshift' -- apps extension scripts | wc -l
0

$ git grep -in 'layout-shift\|layoutshift\|cumulative layout\|web-vitals\|largest-contentful' \
    -- apps extension scripts research docs .project/ROADMAP.md
.project/ROADMAP.md:2867:### M085 — layout-shift
research/spikes/sourcemap-future-scope.md:242:| **bM070 layout-shift** | layout shift | `dev-mode` (`PerformanceObserver`) | **none** | a measured shift |
research/spikes/sourcemap-future-scope.md:431:- `bM070 layout-shift` — a measured shift.

$ grep -n 'No timings' research/16-ssr-runtime.md
175:- No timings: the block reports configured `minimumTime` and `afterTime`, not when it loaded or hydrated

$ grep -n 'carries no timings' docs/feature-proposals.md
624:  - Correction: `defer_blocks` carries no timings. A block reports only its configured `minimumTime`
     (placeholder and loading block) and `afterTime` (loading block), not when it loaded or hydrated
     [measured, `research/raw/ssr-defer.json`]...

$ grep -in 'layout' research/spikes/s13-answer.md
(no output)

$ grep -n 'bM070 layout-shift' research/spikes/sourcemap-future-scope.md
242:| **bM070 layout-shift** | layout shift | `dev-mode` (`PerformanceObserver`) | **none** | a measured shift |
431:- `bM070 layout-shift` — a measured shift.
```

S13 surveyed `PerformanceObserver` long tasks (`research/spikes/s13-answer.md:110`) and resource
timing (`:111`, `:182-192`); it did not survey or measure layout-shift entries, and no raw recording
under `research/raw/` mentions a shift. The defer block record carries no timing of its load
(`research/16-ssr-runtime.md:175`; `docs/feature-proposals.md:624`), and the installed
`DeferBlockData` typings (`node_modules/@angular/core/types/core.d.ts:8694-8720`) have no timestamp,
duration or shift field.

## Verdict

unresolved

## What this settles

- The defer block record exposes **no layout-shift evidence and no load timing**: it cannot bound a
  window around a block load, and no product source reads layout-shift entries today (`0` matches in
  `apps extension scripts`).
- No committed observation in this repository records a shift after a defer load; the source-map note
  itself marks `layout-shift` as missing "a measured shift"
  (`research/spikes/sourcemap-future-scope.md:242,431`).
- Until a page observation records a shift with a bounded window, M085 cannot produce a positive
  block-attributed shift finding: its honest deliverable is cannot-tell-only (or a re-slice), and any
  finding must state the window it observed rather than claim the record timed the block.

## What this does not settle

- Whether a live browser emits `layout-shift` PerformanceObserver entries after the SSR fixture's
  `@defer (hydrate on interaction)` block loads, their `value`/`startTime`, and whether a bounded
  window can attribute a shift to one block rather than another element.
- The browser API surface and thresholds for layout-shift entries were not measured on this host in
  this boundary (no browser drive).
- Any shift evidence on the insurance portal is unmeasured.
