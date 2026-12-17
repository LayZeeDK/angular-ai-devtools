/**
 * The trigger-payoff panel surface — M082 T005 (INTENT.md SC4).
 *
 * The join that decides this pane's answer is `extension/trigger-payoff.js` (T002, the pure
 * trigger-payoff join over the record M082 writes): the pure `triggerPayoff(record)` answering
 *
 *   triggerPayoff(record) -> { state, blocks, limit, reason, observed }
 *
 * with those five keys and no sixth. `state` is one of `answered` or `cannot-tell`; `blocks` is one
 * row per block the record carries, in the record's own `blocks` order and never re-sorted, each row
 * `{ id, triggers, beforeState, beforeIncrementalHydrationState, afterState,
 * afterIncrementalHydrationState, outcome, reason }` where `outcome` is `moved` or `cannot-tell`;
 * `limit` is `observation-window-pairing-no-recorded-fired-trigger` when `answered` and `null`
 * otherwise; `reason` is `null` when `answered` and one closed reason word otherwise; and `observed`
 * quotes the inputs the join was handed and adds nothing.
 *
 * This module is the display half and nothing else: it is handed that answer and renders it, and it
 * reads no page, opens no record, sniffs no URL, fetches no entry and imports nothing at runtime
 * (SC4). The reading is the join's, so the pane never re-decides which block moved or which trigger
 * fired: it prints the state word, the block's own facts the answer carries, the before and after
 * states only where the join answered a move, the limit word where the answer carries one and the
 * reason word the join answered, and no word of its own. There is no DOM access, no selector and no
 * global read anywhere in this file.
 *
 * The two answers this pane renders, over the join's two state words, and nothing else:
 *
 *   answered      at least one block row answered a move. The pane prints its state word, then one
 *                 block's own facts per row in the answer's own order — the block's `id`, each of
 *                 its configured `triggers` strings as its own line, then on a `moved` row the
 *                 before and after `state` words and the before and after
 *                 `incrementalHydrationState` words — the closed reason word on a `cannot-tell` row
 *                 only with no trigger string and no state value beside it, and then the stated
 *                 limit word.
 *   cannot-tell   no block row answered a move. The pane prints its state word, the same block
 *                 rows, and the join's own closed reason word. It carries no limit word, because the
 *                 join carries none in this state, and no state movement anywhere.
 *
 * What the pane does not say, and why that is a rendering rule rather than a fallback:
 *
 * - No remedy, no suggested trigger, no fired-trigger claim, no cause, no command and no schematic
 *   (N9, SC4). The answer carries none of them, so the pane writes none of them: every line it
 *   writes is a label from `LABELS` and a value the answer carries, printed verbatim.
 * - No formatting, rounding, trimming, case folding, locale grouping or HTML interpretation of any
 *   value: a configured trigger string is the string it arrived as and a state word is the word the
 *   observation carried, so an escaped character stays the text it was.
 * - No line the join did not produce and no field the answer does not carry: a row's trigger strings
 *   and before and after states are rendered only where `outcome` is `moved`, and its `reason` only
 *   where `outcome` is `cannot-tell`, so a moved line on a cannot-tell row has nowhere to come from.
 * - No sixth label. `observed` reaches the pane as the inputs the join was given and is not
 *   rendered here: the four keys above are the pane's whole surface, and a fifth line would be the
 *   pane inventing a field the join's answer does not need. The demo's sample fact still carries
 *   it, key for key, because the fact is the join's answer and not a fact written for the pane.
 *
 * Where the answer comes from. The pane neither asks the question nor reads a record: the demo's
 * sample fact is the shipped join's own answer over the record T002 published in
 * `research/raw/m082-trigger-payoff-record.json`, and `panel-demo.spec.ts` re-reads that record,
 * evaluates this join from its own committed text and holds the fact to that answer field for
 * field.
 *
 * No runtime imports and no global CSS: the route `trigger-payoff` reaches this module lazily
 * through `panel-demo.ts` (see `app.routes.ts`), the way `panel-story-gap.ts` is reached, so the
 * module loads under node's type stripping and a suite can execute it rather than scan it. The demo
 * renders it with the baseline stylesheet's own hooks — `section.panel-demo[data-surface][data-state]`,
 * `h2`, `p.state`, `p.line` — so this pane adds no rule of its own.
 */

/** The two state words the join answers, in the order its contract lists them. */
export const ANSWERED = 'answered';
export const CANNOT_TELL = 'cannot-tell';

/** Every state word the surface was written for, in the order it states them. */
export const STATES = [ANSWERED, CANNOT_TELL] as const;

/** One state word of `STATES`. */
export type TriggerPayoffState = (typeof STATES)[number];

/** The one outcome word the join answers for a block row that carries a move; the other is `cannot-tell`. */
export const MOVED = 'moved';

/**
 * The four keys this pane renders, enumerated once and in the join's own order. A fifth label is
 * not rendered because there is no entry for one: this table is the only place a rendered key is
 * spelled, and the SC4 proof holds it to the four of the join's keys the surface answers for — so a
 * pane that grew a `remedy`, a `suggestedTrigger` or a `cause` reddens there naming the surface and
 * the key it invented.
 */
export const FIELDS = ['state', 'blocks', 'limit', 'reason'] as const;

/**
 * The labels the rendered keys print under, enumerated once. Every line the pane writes is one of
 * these labels and a value the answer carries, which is what makes "no field is rendered that the
 * answer does not carry a value for" a reading of this table rather than a claim about the
 * renderer. A block row's own `id` prints under `id`, each configured trigger string prints as its
 * own line under `triggers`, and the before and after state words print under their own labels.
 */
export const LABELS = {
  state: 'state',
  id: 'id',
  triggers: 'triggers',
  beforeState: 'beforeState',
  beforeIncrementalHydrationState: 'beforeIncrementalHydrationState',
  afterState: 'afterState',
  afterIncrementalHydrationState: 'afterIncrementalHydrationState',
  limit: 'limit',
  reason: 'reason',
} as const;

/**
 * The join's reason words, closed set, in the order its contract lists them. The pane never invents
 * one: a reason line is written from the answer's own `reason`, or from a block row's own `reason`
 * on a `cannot-tell` row, and from no other source.
 */
export const REASONS = [
  'no-observed-move',
  'no-paired-observation',
  'zero-configured-triggers',
  'shared-or-unreadable-observation',
  'record-unreadable',
] as const;

/**
 * The attribution limit word the join states on an `answered` answer, in the join's own spelling.
 * The pane prints it only where the answer itself carries it: it is a value the answer carries, not
 * a word this pane adds.
 */
export const LIMIT = 'observation-window-pairing-no-recorded-fired-trigger';

/**
 * What the panel renders for one trigger-payoff answer.
 *
 * `state` is the word the surface renders; `kind` is the same word, the way every panel surface
 * names its own state; `lines` is the whole pane in order, so a caller that renders one flat list
 * still reads the pane whole; and `text` is those lines joined, so a pin can hold one string.
 */
export type TriggerPayoffSurface = {
  readonly state: string;
  readonly kind: string;
  readonly message: string;
  readonly lines: readonly string[];
  readonly text: string;
};

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/** A string as it arrived, or null: an absent or non-string field carries no value to print. */
function writtenString(value: unknown): string | null {
  return typeof value === 'string' && value !== '' ? value : null;
}

/** One line of the pane: a field label, and the value the answer carries under it. */
function line(label: string, value: string): string {
  return `${label}: ${value}`;
}

/** The pane assembled from its lines: the message is the first line and the text is all of them. */
function surface(
  state: string,
  lines: readonly string[],
): TriggerPayoffSurface {
  const first = lines[0] ?? '';
  return { state, kind: state, message: first, lines, text: lines.join('\n') };
}

/**
 * One block row, in the answer's own order: the block's `id`, each configured trigger string as its
 * own line and, on a `moved` row only, the before and after `state` words and the before and after
 * `incrementalHydrationState` words, and on a `cannot-tell` row only the closed reason word with no
 * trigger string and no state value beside it. A row that is no object writes nothing; no value is
 * merged, completed or re-ordered.
 */
function blockRowLines(row: Record<string, unknown>): readonly string[] {
  const lines: string[] = [];
  const id = writtenString(row['id']);
  if (id !== null) lines.push(line(LABELS.id, id));
  const triggers = row['triggers'];
  if (Array.isArray(triggers)) {
    for (const trigger of triggers) {
      const word = writtenString(trigger);
      if (word !== null) lines.push(line(LABELS.triggers, word));
    }
  }

  // A moved row and nothing else: the before and after state words the observations carried, each
  // verbatim, so a line with a state movement the join did not answer has nowhere to come from.
  if (row['outcome'] === MOVED) {
    const beforeState = writtenString(row['beforeState']);
    if (beforeState !== null) lines.push(line(LABELS.beforeState, beforeState));
    const beforeIncrementalHydrationState = writtenString(
      row['beforeIncrementalHydrationState'],
    );
    if (beforeIncrementalHydrationState !== null)
      lines.push(
        line(
          LABELS.beforeIncrementalHydrationState,
          beforeIncrementalHydrationState,
        ),
      );
    const afterState = writtenString(row['afterState']);
    if (afterState !== null) lines.push(line(LABELS.afterState, afterState));
    const afterIncrementalHydrationState = writtenString(
      row['afterIncrementalHydrationState'],
    );
    if (afterIncrementalHydrationState !== null)
      lines.push(
        line(
          LABELS.afterIncrementalHydrationState,
          afterIncrementalHydrationState,
        ),
      );
  }

  // A cannot-tell row and nothing else: the closed reason word, with no trigger string and no state
  // value beside it.
  if (row['outcome'] === CANNOT_TELL) {
    const reason = writtenString(row['reason']);
    if (reason !== null) lines.push(line(LABELS.reason, reason));
  }

  return lines;
}

/**
 * One block's rows, in the answer's own order and never re-sorted. A `blocks` value that is no list
 * writes no row at all rather than a placeholder list.
 */
function blockLines(blocks: unknown): readonly string[] {
  if (!Array.isArray(blocks)) return [];
  const lines: string[] = [];
  for (const row of blocks) {
    if (!isObject(row)) continue;
    lines.push(...blockRowLines(row));
  }
  return lines;
}

/**
 * The trigger-payoff answer rendered as the one panel it is.
 *
 * @param answer the join's `{ state, blocks, limit, reason, observed }`, or a value that is no
 *   answer
 */
export function triggerPayoffPanel(answer?: unknown): TriggerPayoffSurface {
  // A value that is no answer at all states the one thing it can: the word the join answers when
  // it cannot tell. It names no reason, no row and no limit, because the join gives it none, and it
  // prints no sentence of its own — this pane has no prose to write.
  if (!isObject(answer)) {
    return surface(CANNOT_TELL, [line(LABELS.state, CANNOT_TELL)]);
  }

  const stateWord = writtenString(answer['state']);

  // A state word this pane was not written for is rendered as the word it was given and nothing
  // else: the pane has no reading to print for a state nobody wrote.
  if (stateWord === null || !STATES.some((state) => state === stateWord)) {
    const word = stateWord ?? CANNOT_TELL;
    return surface(word, [line(LABELS.state, word)]);
  }

  const lines: string[] = [line(LABELS.state, stateWord)];
  lines.push(...blockLines(answer['blocks']));

  // The stated limit verbatim, and only where the answer carries one: `limit` is `null` in the
  // `cannot-tell` state, so no absence line is printed there.
  const limit = writtenString(answer['limit']);
  if (limit !== null) lines.push(line(LABELS.limit, limit));

  // The reason verbatim, and only where the join published one: `reason` is `null` in the
  // `answered` state, so no absence line is printed there.
  const reason = writtenString(answer['reason']);
  if (reason !== null) lines.push(line(LABELS.reason, reason));

  return surface(stateWord, lines);
}

export const panelTriggerPayoff = triggerPayoffPanel;
export const triggerPayoffSurface = triggerPayoffPanel;
export default triggerPayoffPanel;
