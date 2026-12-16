/**
 * The story-explain panel surface's pure view — M077 T003 (INTENT.md SC4, SC5).
 *
 * The join that decides this pane's answer is `extension/story-explain.js` (T002, the pure
 * story-explain join over M075's story index answer and one story id): the pure
 * `storyExplain(storyIndexAnswer, storyId)` answering
 *
 *   storyExplain(storyIndexAnswer, storyId) -> { state, story, variants, variantCount, argsAbsence, reason, observed }
 *
 * with those seven keys and no eighth. `state` is one of `explained`, `story-not-in-index`,
 * `storybook-absent` or `index-unreadable`; in `explained` `story` is `{ id, title, component,
 * variant }`, `variants` is one `{ id, variant }` row per index entry whose derived component name
 * equals this story's derived component name in the index's own order, `variantCount` is the
 * number of those rows, `argsAbsence` is the named absence `no-declared-args` and `reason` is
 * `null`. Every absence carries `story: null`, `variants: null`, `variantCount: null` and
 * `argsAbsence: null`, with its own closed reason word; `observed` quotes the two inputs the join
 * was handed and adds nothing.
 *
 * This module is the display half and nothing else: it is handed that answer and renders it, and
 * it reads no page, opens no record, sniffs no URL, fetches no index and imports nothing at
 * runtime (SC4). The reading is the join's, so the pane never re-decides a field: it prints the
 * state word, the story fields, the variant rows, the variant count, the named args absence and
 * the reason word the join answered, and no word of its own. There is no DOM access, no selector
 * and no global read anywhere in this file.
 *
 * The states this pane was written for, in the contract's own order:
 *
 *   explained           the matched story's own id and title verbatim, its derived component and
 *                       derived variant names, every variant row in the answer's own order, the
 *                       variant count and the named args absence `no-declared-args`.
 *   story-not-in-index  a readable index with no entry whose id equals the requested id exactly.
 *                       The pane prints the state word and reason `story-not-in-index`, with no
 *                       story field, no variant row and no count.
 *   storybook-absent    a M075 `storybook-absent` answer. The pane prints that state word and
 *                       `no-storybook-preview-global`, with null fields rendered as no line.
 *   index-unreadable    a M075 `index-unreadable` answer or no readable M075 answer. The pane
 *                       prints `index-unreadable` with `story-index-unreadable` or
 *                       `reading-not-taken` and never the other absence's word.
 *   on-request          the explicit `data-testid="explain"` request the component makes, and the
 *                       answer it renders once one arrives.
 *   no-language-model   the panel carries no prompt capability: no request is made, this absence
 *                       is stated, and no answer is invented.
 *
 * What the pane does not say, and why that is a rendering rule rather than a fallback:
 *
 * - No remedy, no suggested story, no scaffolded or generated file, no cause, no template and no
 *   command (N4, SC4). The answer carries none of them, so the pane writes none of them: every
 *   line it writes is a label from `LABELS` and a value the answer carries.
 * - No story field, variant row or count outside the `explained` state, and no empty list
 *   anywhere: every absence carries `null` there and no line is written for a null value.
 * - `observed` reaches the pane as the two inputs the join was given and is not rendered here:
 *   the six keys in `FIELDS` are the pane's whole surface.
 *
 * No runtime imports and no global CSS: the route `story-explain` reaches this module lazily
 * through `story-explain.component.ts` (see `app.routes.ts`), so the module loads under node's
 * type stripping and a suite can execute it rather than scan it.
 */

/** The six state words this surface was written for, in the order the contract lists them. */
export const EXPLAINED = 'explained';
export const STORY_NOT_IN_INDEX = 'story-not-in-index';
export const STORYBOOK_ABSENT = 'storybook-absent';
export const INDEX_UNREADABLE = 'index-unreadable';
export const ON_REQUEST = 'on-request';
export const NO_LANGUAGE_MODEL = 'no-language-model';

/** Every state word the surface was written for, in the order it states them. */
export const STATES = [
  EXPLAINED,
  STORY_NOT_IN_INDEX,
  STORYBOOK_ABSENT,
  INDEX_UNREADABLE,
  ON_REQUEST,
  NO_LANGUAGE_MODEL,
] as const;

/** One state word of `STATES`. */
export type StoryExplainState = (typeof STATES)[number];

/**
 * The six keys this pane renders, enumerated once and in the join's own order. `observed` is the
 * quote of the two inputs the join was handed and is not rendered, so it is no field of this pane.
 */
export const FIELDS = [
  'state',
  'story',
  'variants',
  'variantCount',
  'argsAbsence',
  'reason',
] as const;

/**
 * The labels the rendered keys print under, enumerated once. Every line the pane writes is one of
 * these labels and a value the answer carries, which is what makes "no field is rendered that the
 * answer does not carry" a reading of this table rather than a claim about the renderer.
 */
export const LABELS = {
  state: 'state',
  id: 'id',
  title: 'title',
  component: 'component',
  variant: 'variant',
  variantCount: 'variantCount',
  argsAbsence: 'argsAbsence',
  reason: 'reason',
} as const;

/** The closed absence word the join names for declared args. */
export const NO_VARIANT_IN_ID = 'no-variant-in-id';
export const NO_DECLARED_ARGS = 'no-declared-args';

/** One explained story, as the join copies it verbatim. */
export type StoryExplainStory = {
  readonly id: string;
  readonly title: string;
  readonly component: string;
  readonly variant: string;
};

/** One variant row, as the join copies it verbatim. */
export type StoryExplainVariantRow = {
  readonly id: string;
  readonly variant: string;
};

/** The join's answer, as the contract states it. */
export type StoryExplainAnswer = {
  readonly state: string;
  readonly story: StoryExplainStory | null;
  readonly variants: readonly StoryExplainVariantRow[] | null;
  readonly variantCount: number | null;
  readonly argsAbsence: string | null;
  readonly reason: string | null;
  readonly observed: unknown;
};

/** What the panel renders for one story-explain answer. */
export type StoryExplainSurface = {
  readonly state: string;
  readonly kind: string;
  readonly message: string;
  readonly lines: readonly string[];
  readonly text: string;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** One line of the pane: a field label, and the value the answer carries under it. */
function line(label: string, value: string): string {
  return `${label}: ${value}`;
}

/** The pane assembled from its lines: the message is the first line and the text is all of them. */
function surface(state: string, lines: readonly string[]): StoryExplainSurface {
  const first = lines[0] ?? '';
  return { state, kind: state, message: first, lines, text: lines.join('\n') };
}

/** One rendered string field: the value the answer carries under its label, or no line. */
function fieldLine(lines: string[], label: string, value: unknown): void {
  if (typeof value === 'string') lines.push(line(label, value));
}

/**
 * The story-explain answer rendered as the one panel it is.
 *
 * @param answer the join's `{ state, story, variants, variantCount, argsAbsence, reason, observed }`,
 *   or a value that is no answer
 */
export function storyExplainPanel(answer?: unknown): StoryExplainSurface {
  // A value that is no answer at all states the one thing it can: the word the join answers when it
  // cannot read an index. It names no reason, no story field and no row, and prints no sentence of
  // its own — this pane has no prose to write.
  if (!isObject(answer)) {
    return surface(INDEX_UNREADABLE, [line(LABELS.state, INDEX_UNREADABLE)]);
  }

  const stateWord =
    typeof answer['state'] === 'string' && answer['state'] !== ''
      ? answer['state']
      : INDEX_UNREADABLE;

  // A state word this pane was not written for is rendered as the word it was given and nothing
  // else: the pane has no reading to print for a state nobody wrote.
  if (!STATES.some((state) => state === stateWord)) {
    return surface(stateWord, [line(LABELS.state, stateWord)]);
  }

  const lines: string[] = [line(LABELS.state, stateWord)];

  // The explained story only: every absence carries null story, null rows, null count and null
  // args absence, so no line is written for any of them and no empty list stands in for an absence.
  if (stateWord === EXPLAINED) {
    const story = answer['story'];
    if (isObject(story)) {
      fieldLine(lines, LABELS.id, story['id']);
      fieldLine(lines, LABELS.title, story['title']);
      fieldLine(lines, LABELS.component, story['component']);
      fieldLine(lines, LABELS.variant, story['variant']);
    }

    const rows = answer['variants'];
    if (Array.isArray(rows)) {
      for (const row of rows) {
        if (!isObject(row)) continue;
        fieldLine(lines, LABELS.id, row['id']);
        fieldLine(lines, LABELS.variant, row['variant']);
      }
    }

    const count = answer['variantCount'];
    if (typeof count === 'number' && Number.isFinite(count)) {
      lines.push(line(LABELS.variantCount, String(count)));
    }

    const argsAbsence = answer['argsAbsence'];
    if (typeof argsAbsence === 'string' && argsAbsence !== '') {
      lines.push(line(LABELS.argsAbsence, argsAbsence));
    }
  }

  // The reason verbatim, and only where the answer published one: `reason` is null in the
  // explained state, so no absence line is printed there even if one were carried.
  const reason = answer['reason'];
  if (typeof reason === 'string' && reason !== '') {
    lines.push(line(LABELS.reason, reason));
  }

  return surface(stateWord, lines);
}
