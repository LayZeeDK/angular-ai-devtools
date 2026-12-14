/**
 * The one answer block — M070 T006 (INTENT.md SC1, SC2, SC3, SC4).
 *
 * `research/raw/m070-answer-blocks.json` (T001) is this component's specification: nine answer
 * sites across six surfaces, every one of them driven with the same answer, and exactly two
 * markups among the nine — `class="ai-answer" data-testid="ai-answer"` on the five sites of n1 and
 * n2, and `data-testid="ai-answer"` alone on the four sites of n3, error-explainer, interop and
 * stale-view. This component renders those two shapes and no third.
 *
 * **Compiled, not returned as a string.** T002 landed `answerBlock(value, className)` returning the
 * paragraph as an HTML string, and an HTML string can only be rendered through `[innerHTML]`, which
 * fails three ways: Angular's sanitizer strips `data-*`, so `data-testid="ai-answer"` would
 * disappear from all nine sites; the compiler's content attribute is never stamped on markup built
 * at runtime, so `.ai-answer[_ngcontent-…]` — the rule n1's and n2's own `styles:` carry — would
 * stop matching; and keeping the test id would need `DomSanitizer.bypassSecurityTrustHtml` from
 * `@angular/platform-browser`, which takes the held-out fixture pins from four red to seven. The
 * paragraph therefore sits in this component's `template`, where the compiler stamps both the test
 * id and the content attribute in place.
 *
 * **The host adds no box.** `styles: [':host { display: contents; }']` removes the host element
 * from layout, so the `<p>` is the box a parent's `.ai-answer` rule sees, exactly as it did when
 * each surface wrote the paragraph itself. Nothing else is styled here: the class a site passes is
 * the site's own, and the block adds no rule of its own.
 *
 * **No picker and no chain.** Each surface keeps its own — a chain on n1 and n2, a component picker
 * on n1, n2 and n3 — and a block that carried either would be the shell this milestone refuses.
 * `scripts/answer-block.test.mjs` derives those owners from the six surface sources and refuses
 * them here, so a picker or a chain added to this component reddens naming the surface whose own it
 * would replace.
 *
 * **An empty answer renders nothing at all.** The `@if (value())` guard is what `@if (answer())`
 * does at each site today: no paragraph rather than an empty one, which is what the record measured
 * for a pristine mount of all six surfaces. The guard reads the input signal, so a site whose answer
 * empties (a new prompt, a cleared cache) loses the paragraph rather than leaving an empty one
 * behind.
 *
 * **Two renderings are preserved rather than invented.** An answer is rendered as text, because the
 * interpolation this replaces escaped it: `{{ value() }}` renders `<` and `&` as those characters,
 * so an answer carrying markup characters still renders as text and never as markup. And the class
 * a site passes is bound unchanged — `[class]` with the site's own string — so the two shapes the
 * record holds stay the only two shapes.
 *
 * `answer-block.component.spec.ts` mounts this component through `TestBed` and reads the rendered
 * paragraph, so the shape is proved by rendering rather than by reading the source.
 */
import { Component, input } from '@angular/core';

@Component({
  selector: 'app-answer',
  template: `@if (value()) {
    <p [class]="className()" data-testid="ai-answer">{{ value() }}</p>
  }`,
  styles: [':host { display: contents; }'],
})
export class AnswerBlockComponent {
  /**
   * The answer text, exactly as the site holds it. Interpolated as text, so markup characters in an
   * answer render as those characters; empty means no paragraph renders at all.
   */
  readonly value = input.required<string>();

  /**
   * The site's own `class` — `ai-answer` at the five classed sites, nothing at the four unclassed
   * ones — passed through unchanged, and never a class this component invents.
   */
  readonly className = input<string>('');
}
