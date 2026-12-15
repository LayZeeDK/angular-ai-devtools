/**
 * The story-gap panel surface — M076 T003 (INTENT.md SC4).
 *
 * The join that decides this pane's answer is `extension/story-gap.js` (T002, the pure story-gap
 * join over the panel's component record and M075's story index answer): the pure
 * `storyGap(storyIndexAnswer, componentRecord)` answering
 *
 *   storyGap(storyIndexAnswer, componentRecord) -> { state, uncovered, unknown, reason, observed }
 *
 * with those five keys and no sixth. `state` is one of `gap`, `covered`, `storybook-absent`,
 * `index-unreadable` or `record-unreadable`; `uncovered` is the component `name` strings the record
 * carries that no story's derived component name equals, one row per distinct name at its first
 * occurrence in the record's own order, and `null` in every absence state; `unknown` is the story
 * `id` strings whose derived component name equals no component `name` the record carries, one row
 * per index entry in the index's own order, and `null` in every absence state; `reason` is `null`
 * exactly in the `gap` and `covered` states and one of the closed reason words otherwise; and
 * `observed` quotes the two inputs the join was given and adds nothing.
 *
 * This module is the display half and nothing else: it is handed that answer and renders it, and
 * it reads no page, opens no record, sniffs no URL, fetches no index and imports nothing at runtime
 * (SC4). The reading is the join's, so the pane never re-decides whether a component has a story:
 * it prints the state word, the rows the answer carries and the reason word the join answered, and
 * no word of its own. There is no DOM access, no selector and no global read anywhere in this file.
 *
 * The five answers this pane renders, over the join's five state words, and nothing else:
 *
 *   gap                 the pair was readable and at least one gap row exists. The pane prints the
 *                       uncovered component rows under one label and the unknown-component story
 *                       rows under another, each verbatim in the answer's own order. A gap row
 *                       carries only the component `name` or the story `id`.
 *   covered             the pair was readable and both lists are empty. The pane prints its state
 *                       word with no row of either kind and never an absence.
 *   storybook-absent    the story index answer carried no Storybook global. The pane prints its
 *                       state word and `no-storybook-preview-global` verbatim, with no row.
 *   index-unreadable    the story index was not readable. The pane prints its state word and its
 *                       own reason word (`story-index-unreadable` or `reading-not-taken`), never
 *                       `no-storybook-preview-global` and never an empty list.
 *   record-unreadable   the component record was not readable. The pane prints its state word and
 *                       its own closed reason word, with no row of either kind.
 *
 * What the pane does not say, and why that is a rendering rule rather than a fallback:
 *
 * - No remedy, no suggested story, no scaffolded file, no generated file, no cause, no template and
 *   no command (N3, SC3). The answer carries none of them, so the pane writes none of them: every
 *   line it writes is a label from `LABELS` and a value the answer carries.
 * - No row outside the `gap` state, and no empty list anywhere: `uncovered` and `unknown` are
 *   `null` in every absence state and empty in `covered`, so no row is written there.
 * - No sixth label. `observed` reaches the pane as the inputs the join was given and is not
 *   rendered here: the four keys above are the pane's whole surface, and a fifth line would be the
 *   pane inventing a field the join's answer does not need. The demo's sample fact still carries
 *   it, key for key, because the fact is the join's answer and not a fact written for the pane.
 *
 * Where the answer comes from. The pane neither asks the question nor reads a record: the demo's
 * sample fact is the shipped join's own answer over the recorded fixture pair T001 published in
 * `research/raw/m076-story-gap-inputs.json` (the recorded index beside the recorded component
 * record), and `panel-demo.spec.ts` re-reads that record, evaluates this join from its own
 * committed text and holds the fact to that answer field for field.
 *
 * No runtime imports and no global CSS: the route `story-gap` reaches this module lazily through
 * `panel-demo.ts` (see `app.routes.ts`), the way `panel-story-index.ts` is reached, so the module
 * loads under node's type stripping and a suite can execute it rather than scan it. The demo
 * renders it with the baseline stylesheet's own hooks — `section.panel-demo[data-surface][data-state]`,
 * `h2`, `p.state`, `p.line` — so this pane adds no rule of its own.
 */

/** The five state words the join answers, in the order its contract lists them. */
export const GAP = 'gap';
export const COVERED = 'covered';
export const STORYBOOK_ABSENT = 'storybook-absent';
export const INDEX_UNREADABLE = 'index-unreadable';
export const RECORD_UNREADABLE = 'record-unreadable';

/** Every state word the surface was written for, in the order it states them. */
export const STATES = [
  GAP,
  COVERED,
  STORYBOOK_ABSENT,
  INDEX_UNREADABLE,
  RECORD_UNREADABLE,
] as const;

/** One state word of `STATES`. */
export type StoryGapState = (typeof STATES)[number];

/**
 * The four keys this pane renders, enumerated once and in the join's own order. A fifth label is
 * not rendered because there is no entry for one: this table is the only place a rendered key is
 * spelled, and `panel-demo.spec.ts` holds it to the four of the join's keys the surface answers
 * for — so a pane that grew a `remedy`, a `suggestedStory` or a `generatedFile` reddens there
 * naming the surface and the key it invented.
 */
export const FIELDS = ['state', 'uncovered', 'unknown', 'reason'] as const;

/**
 * The labels the rendered keys print under, enumerated once. Every line the pane writes is one of
 * these labels and a value the answer carries, which is what makes "no field is rendered that the
 * answer does not carry" a reading of this table rather than a claim about the renderer. The
 * uncovered component rows print under `uncovered` and the unknown-component story rows under
 * `unknown`, so the two gap kinds stay apart.
 */
export const LABELS = {
  state: 'state',
  uncovered: 'uncovered',
  unknown: 'unknown',
  reason: 'reason',
} as const;

/**
 * The join's reason words, closed set, in the order its contract lists them. The pane never
 * invents one: the reason line is written from the answer's own `reason` and no other source.
 */
export const REASONS = [
  'no-storybook-preview-global',
  'story-index-unreadable',
  'reading-not-taken',
  'agent-not-installed',
  'no-profiler',
  'enumerate-without-getter',
  'unreadable-source',
  'unreadable-record',
] as const;

/**
 * What the panel renders for one story-gap answer.
 *
 * `state` is the word the surface renders; `kind` is the same word, the way every panel surface
 * names its own state; `lines` is the whole pane in order, so a caller that renders one flat list
 * still reads the pane whole; and `text` is those lines joined, so a pin can hold one string.
 */
export type StoryGapSurface = {
  readonly state: string;
  readonly kind: string;
  readonly message: string;
  readonly lines: readonly string[];
  readonly text: string;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A string that says something, as it arrived, or null: a blank field states nothing. */
function writtenString(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

/** One line of the pane: a field label, and the value the answer carries under it. */
function line(label: string, value: string): string {
  return `${label}: ${value}`;
}

/** The pane assembled from its lines: the message is the first line and the text is all of them. */
function surface(state: string, lines: readonly string[]): StoryGapSurface {
  const first = lines[0] ?? '';
  return { state, kind: state, message: first, lines, text: lines.join('\n') };
}

/**
 * One row per value the answer carries under one key, in the answer's own order, each printing
 * that value verbatim under its own label. A row whose value is no string, or is blank, is not a
 * row this pane can print and writes nothing; nothing is merged, deduplicated or completed. A
 * value that is no list writes no row at all.
 */
function rowLines(
  answer: Record<string, unknown>,
  key: string,
  label: string,
): readonly string[] {
  const rows = answer[key];
  if (!Array.isArray(rows)) return [];
  const lines: string[] = [];
  for (const row of rows) {
    if (typeof row !== 'string' || row === '') continue;
    lines.push(line(label, row));
  }
  return lines;
}

/**
 * The story-gap answer rendered as the one panel it is.
 *
 * @param answer the join's `{ state, uncovered, unknown, reason, observed }`, or a value that is no
 *   answer
 */
export function storyGapPanel(answer?: unknown): StoryGapSurface {
  // A value that is no answer at all states the one thing it can: the word the join answers when it
  // cannot read an index. It names no reason, no row and no observed quote, because the join gives
  // it none, and it prints no sentence of its own — this pane has no prose to write.
  if (!isObject(answer)) {
    return surface(INDEX_UNREADABLE, [line(LABELS.state, INDEX_UNREADABLE)]);
  }

  const stateWord = writtenString(answer['state']);

  // A state word this pane was not written for is rendered as the word it was given and nothing
  // else: the pane has no reading to print for a state nobody wrote.
  if (stateWord === null || !STATES.some((state) => state === stateWord)) {
    const word = stateWord ?? INDEX_UNREADABLE;
    return surface(word, [line(LABELS.state, word)]);
  }

  const lines: string[] = [line(LABELS.state, stateWord)];

  // Both gap kinds, and only in the `gap` state: covered carries empty lists and both absences carry
  // `null`, so no row is written for any of them and no empty list stands in for an absence.
  if (stateWord === GAP) {
    lines.push(...rowLines(answer, 'uncovered', LABELS.uncovered));
    lines.push(...rowLines(answer, 'unknown', LABELS.unknown));
  }

  // The reason verbatim, and only where the join published one: `reason` is `null` exactly in the
  // `gap` and `covered` states, so neither prints an absence line even if one were carried.
  if (stateWord !== GAP && stateWord !== COVERED) {
    const reason = writtenString(answer['reason']);
    if (reason !== null) lines.push(line(LABELS.reason, reason));
  }

  return surface(stateWord, lines);
}

export const panelStoryGap = storyGapPanel;
export const storyGapSurface = storyGapPanel;
export default storyGapPanel;
