/**
 * The defer-payload-cost panel surface — M081 T005 (INTENT.md SC4).
 *
 * The join that decides this pane's answer is `extension/defer-payload-cost.js` (T002, the pure
 * defer-payload-cost join over the record M081 writes): the pure `deferPayloadCost(record)`
 * answering
 *
 *   deferPayloadCost(record) -> { state, blocks, limit, reason, observed }
 *
 * with those five keys and no sixth. `state` is one of `answered` or `cannot-tell`; `blocks` is one
 * row per block the record carries, in the record's own `blocks` order and never re-sorted, each row
 * `{ id, state, incrementalHydrationState, triggers, outcome, name, transferSize, field, reason }`
 * where `outcome` is `cost` or `cannot-tell`; `limit` is
 * `observation-window-pairing-no-recorded-chunk-identity` when `answered` and `null` otherwise;
 * `reason` is `null` when `answered` and one closed reason word otherwise; and `observed` quotes the
 * inputs the join was handed and adds nothing.
 *
 * This module is the display half and nothing else: it is handed that answer and renders it, and it
 * reads no page, opens no record, sniffs no URL, fetches no entry and imports nothing at runtime
 * (SC4). The reading is the join's, so the pane never re-decides which block was paired or which
 * entry paid for it: it prints the state word, the block facts the answer carries, the entry's URL
 * and `transferSize` only where the join answered a cost, the limit word where the answer carries
 * one and the reason word the join answered, and no word of its own. There is no DOM access, no
 * selector and no global read anywhere in this file.
 *
 * The two answers this pane renders, over the join's two state words, and nothing else:
 *
 *   answered      at least one block row answered a cost. The pane prints its state word, then one
 *                 block's own facts per row in the answer's own order — the block's `id`, its
 *                 `state`, its `incrementalHydrationState` and each of its `triggers` as its own
 *                 line — the entry's `name` verbatim, its `transferSize` value verbatim and the
 *                 field word `transferSize` under `field` on a `cost` row only, the closed reason
 *                 word on a `cannot-tell` row only and no cost and no URL beside it, and then the
 *                 stated limit word.
 *   cannot-tell   no block row answered a cost. The pane prints its state word, the same block
 *                 rows, and the join's own closed reason word. It carries no limit word, because the
 *                 join carries none in this state, and no row of cost anywhere.
 *
 * What the pane does not say, and why that is a rendering rule rather than a fallback:
 *
 * - No remedy, no suggested chunk, no preload hint, no cause, no command and no schematic (N3,
 *   SC4). The answer carries none of them, so the pane writes none of them: every line it writes is
 *   a label from `LABELS` and a value the answer carries, printed verbatim.
 * - No formatting, rounding, trimming, case folding, locale grouping or HTML interpretation of any
 *   value: the entry's `transferSize` is the number's own digits and its `name` is the string it
 *   arrived as, so a measured `0` prints as `0` and an escaped character stays the text it was.
 * - No line the join did not produce and no field the answer does not carry: a row's `name`,
 *   `transferSize` and `field` are rendered only where `outcome` is `cost`, and its `reason` only
 *   where `outcome` is `cannot-tell`, so a cost line on a cannot-tell row has nowhere to come from.
 * - No sixth label. `observed` reaches the pane as the inputs the join was given and is not
 *   rendered here: the four keys above are the pane's whole surface, and a fifth line would be the
 *   pane inventing a field the join's answer does not need. The demo's sample fact still carries
 *   it, key for key, because the fact is the join's answer and not a fact written for the pane.
 *
 * Where the answer comes from. The pane neither asks the question nor reads a record: the demo's
 * sample fact is the shipped join's own answer over the record T002 published in
 * `research/raw/m081-defer-payload-record.json`, and `panel-demo.spec.ts` re-reads that record,
 * evaluates this join from its own committed text and holds the fact to that answer field for
 * field.
 *
 * No runtime imports and no global CSS: the route `defer-payload-cost` reaches this module lazily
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
export type DeferPayloadCostState = (typeof STATES)[number];

/** The one outcome word the join answers for a block row that carries a cost; the other is `cannot-tell`. */
export const COST = 'cost';

/**
 * The four keys this pane renders, enumerated once and in the join's own order. A fifth label is
 * not rendered because there is no entry for one: this table is the only place a rendered key is
 * spelled, and the SC4 proof holds it to the four of the join's keys the surface answers for — so a
 * pane that grew a `remedy`, a `suggestedChunk` or a `cause` reddens there naming the surface and
 * the key it invented.
 */
export const FIELDS = ['state', 'blocks', 'limit', 'reason'] as const;

/**
 * The labels the rendered keys print under, enumerated once. Every line the pane writes is one of
 * these labels and a value the answer carries, which is what makes "no field is rendered that the
 * answer does not carry a value for" a reading of this table rather than a claim about the
 * renderer. A block row's own `state` prints under `state`, the same label the surface's state word
 * prints under, and each trigger of a row prints as its own line under `triggers`.
 */
export const LABELS = {
  state: 'state',
  id: 'id',
  incrementalHydrationState: 'incrementalHydrationState',
  triggers: 'triggers',
  name: 'name',
  transferSize: 'transferSize',
  field: 'field',
  limit: 'limit',
  reason: 'reason',
} as const;

/**
 * The join's reason words, closed set, in the order its contract lists them. The pane never invents
 * one: a reason line is written from the answer's own `reason`, or from a block row's own `reason`
 * on a `cannot-tell` row, and from no other source.
 */
export const REASONS = [
  'no-paired-entry',
  'block-not-loaded',
  'missing-or-non-numeric-size',
  'shared-entry-or-block',
  'record-unreadable',
] as const;

/**
 * The attribution limit word the join states on an `answered` answer, in the join's own spelling.
 * The pane prints it only where the answer itself carries it: it is a value the answer carries, not
 * a word this pane adds.
 */
export const LIMIT = 'observation-window-pairing-no-recorded-chunk-identity';

/**
 * What the panel renders for one defer-payload-cost answer.
 *
 * `state` is the word the surface renders; `kind` is the same word, the way every panel surface
 * names its own state; `lines` is the whole pane in order, so a caller that renders one flat list
 * still reads the pane whole; and `text` is those lines joined, so a pin can hold one string.
 */
export type DeferPayloadCostSurface = {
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

/**
 * A value as the answer carries it, printed verbatim and nothing else: a string is its own
 * characters with nothing trimmed, folded or escaped, and a number is its own digits with nothing
 * rounded or grouped, so a measured `0` prints as `0`. Any other kind carries no printable value.
 */
function verbatim(value: unknown): string | null {
  if (typeof value === 'string') return value === '' ? null : value;
  if (typeof value === 'number') return String(value);
  return null;
}

/** One line of the pane: a field label, and the value the answer carries under it. */
function line(label: string, value: string): string {
  return `${label}: ${value}`;
}

/** The pane assembled from its lines: the message is the first line and the text is all of them. */
function surface(
  state: string,
  lines: readonly string[],
): DeferPayloadCostSurface {
  const first = lines[0] ?? '';
  return { state, kind: state, message: first, lines, text: lines.join('\n') };
}

/**
 * One block row, in the answer's own order: the block facts the answer carries — its `id`, its
 * `state`, its `incrementalHydrationState` and each of its `triggers` as its own line — then, on a
 * `cost` row only, the entry's `name` verbatim, its `transferSize` value verbatim and the field word
 * `transferSize`, and on a `cannot-tell` row only the closed reason word with no cost and no URL
 * beside it. A row that is no object writes nothing; no value is merged, completed or re-ordered.
 */
function blockRowLines(row: Record<string, unknown>): readonly string[] {
  const lines: string[] = [];
  const id = writtenString(row['id']);
  if (id !== null) lines.push(line(LABELS.id, id));
  const stateWord = writtenString(row['state']);
  if (stateWord !== null) lines.push(line(LABELS.state, stateWord));
  const hydration = writtenString(row['incrementalHydrationState']);
  if (hydration !== null)
    lines.push(line(LABELS.incrementalHydrationState, hydration));
  const triggers = row['triggers'];
  if (Array.isArray(triggers)) {
    for (const trigger of triggers) {
      const word = writtenString(trigger);
      if (word !== null) lines.push(line(LABELS.triggers, word));
    }
  }

  // A cost row and nothing else: the entry's URL verbatim, its `transferSize` value verbatim and
  // the field word. Both are the answer's own values, so a line with cost the join did not answer
  // has nowhere to come from, and a measured `0` renders as `0`.
  if (row['outcome'] === COST) {
    const name = writtenString(row['name']);
    if (name !== null) lines.push(line(LABELS.name, name));
    const transferSize = verbatim(row['transferSize']);
    if (transferSize !== null)
      lines.push(line(LABELS.transferSize, transferSize));
    const field = writtenString(row['field']);
    if (field !== null) lines.push(line(LABELS.field, field));
  }

  // A cannot-tell row and nothing else: the closed reason word, with no cost and no URL beside it.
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
 * The defer-payload-cost answer rendered as the one panel it is.
 *
 * @param answer the join's `{ state, blocks, limit, reason, observed }`, or a value that is no
 *   answer
 */
export function deferPayloadCostPanel(
  answer?: unknown,
): DeferPayloadCostSurface {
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

export const panelDeferPayloadCost = deferPayloadCostPanel;
export const deferPayloadCostSurface = deferPayloadCostPanel;
export default deferPayloadCostPanel;
