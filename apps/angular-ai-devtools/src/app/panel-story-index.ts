/**
 * The story-index panel surface — M075 T003 (INTENT.md SC2).
 *
 * The join that decides this pane's answer is `extension/storybook-index.js` (T002, the only reader
 * of a page's Storybook story index): the pure `storybookIndex(reading)` over the raw observation
 * one page read made, answering
 *
 *   storybookIndex(reading) -> { state, source, count, stories, reason, observed }
 *
 * with those six keys and no seventh. `state` is one of `index`, `storybook-absent` or
 * `index-unreadable`; `source` is the one documented global's own name in the `index` state and
 * `null` otherwise; `count` is the number of entries the index carries and `null` where no index was
 * read; `stories` is the index's own rows in its own order, each `{ id, title }` copied verbatim,
 * and `null` where no index was read; `reason` is `null` exactly in the `index` state and one of the
 * closed reason words otherwise; and `observed` quotes the reading the join was given and adds
 * nothing.
 *
 * This module is the display half and nothing else: it is handed that answer and renders it, and it
 * reads no page, opens no record, sniffs no URL, fetches no index and imports nothing at runtime
 * (SC2). The reading is the join's, so the pane never re-decides whether a page carries Storybook:
 * it prints the state word and the reason word the join answered, and no word of its own. There is
 * no DOM access, no selector and no global read anywhere in this file — what a page's main frame
 * carried is the thing the reading measured, and a pane that went looking for a global would be
 * answering a question nobody asked it.
 *
 * The four answers this pane renders, over the join's three state words, and nothing else:
 *
 *   index, with stories   the page carried the one documented global and its index is readable.
 *                         The pane prints the named source `window.__STORYBOOK_PREVIEW__`, the
 *                         count the index itself states and one row per story carrying that story's
 *                         own id and title in the index's own order. Two stories sharing a title stay
 *                         two rows because their ids differ; no row is merged by title, no row is
 *                         dropped, and no id or title the index did not carry is written.
 *   index, zero stories   the same index answer with count 0 and no story row, and never the
 *                         non-Storybook absence.
 *   storybook-absent      the page carried no global. The pane prints the state word and the one
 *                         reason word `no-storybook-preview-global` verbatim, with no story row, no
 *                         count, no source and no remedy.
 *   index-unreadable      the page carried the global and no readable index. The pane prints the
 *                         state word and its own reason word (`story-index-unreadable`, or
 *                         `reading-not-taken` for a reading the join was not given) and never the
 *                         non-Storybook word and never an empty story list.
 *
 * What the pane does not say, and why that is a rendering rule rather than a fallback:
 *
 * - No remedy, no cause and no suggestion. The answer carries none of the three, so the pane writes
 *   none of them: no "install Storybook", no "the global was never defined" and no repair. Every
 *   line it writes is a label from `LABELS` and a value the answer carries.
 * - No count where the answer carries none. The two absences carry `count: null` and the pane writes
 *   no count line for them — never a zero standing in for an index nobody read.
 * - No story row outside the `index` state, and no empty list anywhere: `stories` is `null` in both
 *   absences, so no row is written, and an `index` answer with zero stories prints `count: 0` with no
 *   row beside it.
 * - No sixth label. `observed` reaches the pane as the reading the join was given and is not rendered
 *   here: the five keys above are the pane's whole surface, and a sixth line would be the pane
 *   inventing a field the join's answer does not need. The demo's sample fact still carries it, key
 *   for key, because the fact is the join's answer and not a fact written for the pane.
 *
 * Where the answer comes from. The pane neither asks the question nor reads a page: the demo's
 * sample fact is the shipped join's own answer over the story index T001 recorded verbatim in
 * `research/raw/m075-storybook-preview.json` (`fixture.storyIndex`), and `panel-demo.spec.ts`
 * re-reads that record, evaluates this join from its own committed text and holds the fact to that
 * answer field for field — with the count held to the index's own length, so a fact that fabricated
 * a count reddens there naming the number it reported. The recorded fixture page carried three
 * stories, two of them sharing a title, so the sampled answer is the interesting one: three rows in
 * the index's own order, never two merged by title.
 *
 * No runtime imports and no global CSS: the route `story-index` reaches this module lazily through
 * `panel-demo.ts` (see `app.routes.ts`), the way `panel-head-state.ts` is reached, so the module
 * loads under node's type stripping and a suite can execute it rather than scan it. The demo renders
 * it with the baseline stylesheet's own hooks — `section.panel-demo[data-surface][data-state]`, `h2`,
 * `p.state`, `p.line` — so this pane adds no rule of its own.
 */

/** The three state words the join answers, in the order its contract lists them. */
export const INDEX = 'index';
export const STORYBOOK_ABSENT = 'storybook-absent';
export const INDEX_UNREADABLE = 'index-unreadable';

/** Every state word the surface was written for, in the order it states them. */
export const STATES = [INDEX, STORYBOOK_ABSENT, INDEX_UNREADABLE] as const;

/** One state word of `STATES`. */
export type StoryIndexState = (typeof STATES)[number];

/**
 * The five keys this pane renders, enumerated once and in the join's own order. A sixth label is not
 * rendered because there is no entry for one: this table is the only place a rendered key is spelled,
 * and `panel-demo.spec.ts` holds it to the five of the join's keys the surface answers for — so a
 * pane that grew a `remedy`, a `cause` or a suggestion reddens there naming the surface and the key
 * it invented.
 */
export const FIELDS = [
  'state',
  'source',
  'count',
  'stories',
  'reason',
] as const;

/**
 * The labels the rendered keys print under, enumerated once. Every line the pane writes is one of
 * these labels and a value the answer carries, which is what makes "no field is rendered that the
 * answer does not carry" a reading of this table rather than a claim about the renderer. Each label
 * is the key's own name, except that one entry of `stories` prints under the singular `story` with
 * its own `id` and `title` copied verbatim.
 */
export const LABELS = {
  state: 'state',
  source: 'source',
  count: 'count',
  story: 'story',
  reason: 'reason',
} as const;

/**
 * The join's reason words, closed set, in the order its contract lists them. The pane never invents
 * one: the reason line is written from the answer's own `reason` and no other source.
 */
export const REASONS = [
  'no-storybook-preview-global',
  'story-index-unreadable',
  'reading-not-taken',
] as const;

/**
 * What the panel renders for one story-index answer.
 *
 * `state` is the word the surface renders; `kind` is the same word, the way every panel surface names
 * its own state; `lines` is the whole pane in order, so a caller that renders one flat list still
 * reads the pane whole; and `text` is those lines joined, so a pin can hold one string.
 */
export type StoryIndexSurface = {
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
function surface(state: string, lines: readonly string[]): StoryIndexSurface {
  const first = lines[0] ?? '';
  return { state, kind: state, message: first, lines, text: lines.join('\n') };
}

/**
 * One row per story the answer carries, in the index's own order, each printing the entry's own id
 * and title copied verbatim. A row whose entry carries no string id or no string title is not a row
 * this pane can print and writes nothing; nothing is merged by title, deduplicated or completed. An
 * answer whose `stories` is `null` (both absences) or not a list writes no row at all.
 */
function storyLines(answer: Record<string, unknown>): readonly string[] {
  const stories = answer['stories'];
  if (!Array.isArray(stories)) return [];
  const lines: string[] = [];
  for (const story of stories) {
    if (!isObject(story)) continue;
    const id = story['id'];
    const title = story['title'];
    if (typeof id !== 'string' || typeof title !== 'string') continue;
    lines.push(line(LABELS.story, JSON.stringify({ id, title })));
  }
  return lines;
}

/**
 * The story-index answer rendered as the one panel it is.
 *
 * @param answer the join's `{ state, source, count, stories, reason, observed }`, or a value that is
 *   no answer
 */
export function storyIndexPanel(answer?: unknown): StoryIndexSurface {
  // A value that is no answer at all states the one thing it can: the word the join answers when it
  // cannot read an index. It names no source, no count and no reason, because the join gives it
  // none, and it prints no sentence of its own — this pane has no prose to write.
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

  // The one documented global's own name, and only where the join named it: null in both absences
  // writes no source line rather than a blank or a guessed global.
  const source = writtenString(answer['source']);
  if (source !== null) lines.push(line(LABELS.source, source));

  // The count the index itself states, and only where an index was read: `null` writes no line, and
  // a zero-story index prints `count: 0` because zero is a count the index states.
  const count = answer['count'];
  if (typeof count === 'number' && Number.isFinite(count)) {
    lines.push(line(LABELS.count, String(count)));
  }

  // One row per story in the index's own order, and no row at all for either absence or for a
  // zero-story index.
  lines.push(...storyLines(answer));

  // The reason verbatim, and only where the join published one: the `index` state names no absence.
  const reason = writtenString(answer['reason']);
  if (reason !== null) lines.push(line(LABELS.reason, reason));

  return surface(stateWord, lines);
}

export const panelStoryIndex = storyIndexPanel;
export const storyIndexSurface = storyIndexPanel;
export default storyIndexPanel;
