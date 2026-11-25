// M070 T002 — the one answer block: the paragraph every answer site renders, declared once.
//
// `research/raw/m070-answer-blocks.json` (T001) is this file's specification. It records nine answer
// sites across six surfaces, every one of them driven with the same answer, and exactly two markups
// among the nine:
//
//   classed    <p data-testid="ai-answer" class="ai-answer"> … </p>   5 sites: n1 three, n2 two
//   unclassed  <p data-testid="ai-answer"> … </p>                     4 sites: n3, error-explainer,
//                                                                     interop, stale-view
//
// The two shapes are the two opening tags and nothing else, and the attribute order below is the
// order the record serialised — `data-testid` before `class` — so a site that passes the record's
// own text renders the record's own bytes.
//
// The function adds no whitespace of its own. Four of the nine recorded markups pad their answer
// with one space either side, and those four are the sites whose paragraph is one line per
// interpolation (n1 twice, n2 twice); n1's third site is classed and unpadded. The padding is
// therefore the site's layout, not the shape's, and the value a caller passes is the text the
// record measured inside the paragraph.
//
// Why a function and not a component: a standalone component would add a host element at all nine
// sites and break the `.ai-answer` rules that live in the parents' own `styles:`
// (`n1-update-cause.component.ts` and `n2-signal-provenance.component.ts`), and this tree has never
// used `<ng-content>`, `ngTemplateOutlet` or a `@Directive`. Interpolating an imported TS constant
// into an element that keeps its literal `class` and `data-testid` is the tree's own precedent:
// `error-explainer.component.ts` interpolates `EMPTY_STATE` into one.
//
// No picker and no chain. Each surface keeps its own — a chain on n1 and n2, a component picker on
// n1, n2 and n3 — and a block that carried either would be the shell this milestone refuses. The
// suite beside this file derives those owners from the six surface sources and refuses them here,
// so a picker or a chain added to this module reddens naming the surface whose own it would replace.
//
// Two renderings are preserved rather than invented:
//
// - An answer is escaped as text, because the interpolation this replaces escapes it: `{{ answer() }}`
//   renders `<` and `&` as those characters, so an answer carrying markup characters must still
//   render as text and never as markup.
// - An empty or nullish answer returns the empty string rather than an empty paragraph, which is what
//   `@if (answer())` does today — the record measured zero answer paragraphs in a pristine mount of
//   all six surfaces.

/** The `data-testid` every answer paragraph answers to, as the record names it for all nine sites. */
export const ANSWER_TESTID = 'ai-answer';

/**
 * The markup of one answer paragraph: the classed shape when `className` is given, the unclassed one
 * when it is not, and the empty string when there is no answer to render.
 *
 * @param value the answer text, exactly as the record measured it inside the paragraph
 * @param className the site's own `class`, passed through unchanged; omitted for an unclassed site
 */
export function answerBlock(value: string, className?: string): string {
  const text = String(value ?? '');
  if (text === '') {
    return '';
  }
  const classAttribute =
    className === undefined || className === ''
      ? ''
      : ` class="${escapeAttribute(className)}"`;
  return `<p data-testid="${ANSWER_TESTID}"${classAttribute}>${escapeText(text)}</p>`;
}

/** Escape an answer for a text position, as Angular's interpolation escapes it. */
function escapeText(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

/** Escape a class name for an attribute position, so a quote cannot end the attribute. */
function escapeAttribute(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}
