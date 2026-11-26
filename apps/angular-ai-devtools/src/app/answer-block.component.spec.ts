/**
 * `AnswerBlockComponent` — M070 T006 (INTENT.md SC1, SC2, SC3, SC4).
 *
 * The component's shape is proved here by rendering it, not by reading its source: every case mounts
 * it through `TestBed`, writes its two inputs and reads the nodes the DOM actually holds. The three
 * things this file holds:
 *
 * 1. **The two shapes the record measured, and no third.** Five of the nine sites render
 *    `class="ai-answer" data-testid="ai-answer"` and four render `data-testid="ai-answer"` alone, so
 *    the class a site passes is the class the paragraph carries, an unclassed site gets no class
 *    token, and the paragraph carries no attribute the two shapes do not. It is also asserted to
 *    carry the compiler's content attribute, because being compiled in place is what T006 is for: an
 *    HTML string rendered through `[innerHTML]` would carry neither it nor `data-testid`.
 * 2. **Nothing at all for an empty answer.** Not an empty paragraph: no element, no test id node, no
 *    text. This is what `@if (answer())` does at each of the nine sites today, and what the record
 *    measured in a pristine mount of all six surfaces — and it holds when the answer empties after a
 *    render as well as on the first one, because the guard reads the input signal.
 * 3. **An answer rendered as text.** `{{ value() }}` is what the sites interpolate, so an answer
 *    carrying `<` or `&` renders as those characters and never as markup.
 *
 * The host is constrained by `styles: [':host { display: contents; }']`, which jsdom applies no
 * cascade for; that rule, the selector, the two input declarations and the exact paragraph markup
 * are pinned by `scripts/answer-block.test.mjs`, which reads this component's source. What this file
 * proves is that no second element stands between the host and the paragraph, which is the part
 * rendering can show.
 */
import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AnswerBlockComponent } from './answer-block.component';

/** The answer the record was taken with, and the class the five classed sites pass. */
const ANSWER = 'The answer the record was taken with.';
const CLASSED = 'ai-answer';

interface Rendered {
  readonly fixture: ComponentFixture<AnswerBlockComponent>;
  readonly host: HTMLElement;
}

/**
 * Mounts the block with one answer and, when a site has one, its own class. `className` is left
 * unwritten for the unclassed sites, so their shape is the component's own default rather than a
 * value this spec chose.
 */
function render(value: string, className?: string): Rendered {
  TestBed.resetTestingModule();
  TestBed.configureTestingModule({ imports: [AnswerBlockComponent] });
  const fixture = TestBed.createComponent(AnswerBlockComponent);
  fixture.componentRef.setInput('value', value);
  if (className !== undefined) {
    fixture.componentRef.setInput('className', className);
  }
  fixture.detectChanges();
  return { fixture, host: fixture.nativeElement as HTMLElement };
}

/** Writes a new answer into a mounted block and renders it, as a site's own signal would. */
function answer(
  fixture: ComponentFixture<AnswerBlockComponent>,
  value: string,
): void {
  fixture.componentRef.setInput('value', value);
  fixture.detectChanges();
}

/** Every answer paragraph the block rendered, in document order. */
function paragraphs(host: HTMLElement): readonly HTMLParagraphElement[] {
  return Array.from(host.querySelectorAll('p'));
}

/** The one answer paragraph the block rendered, refusing any other count. */
function theParagraph(host: HTMLElement): HTMLParagraphElement {
  const found = paragraphs(host);
  const [first] = found;
  if (found.length !== 1 || first === undefined) {
    throw new Error(
      `the block rendered ${String(found.length)} paragraph(s), and one answer is one paragraph`,
    );
  }
  return first;
}

/** The attribute prefix Angular's emulated encapsulation stamps on a compiled element. */
const ANGULAR_CONTENT_ATTRIBUTE = /^_ngcontent-/;

/** The attribute names the template writes, sorted, with the compiled content attribute set aside. */
function attributeNames(element: Element): readonly string[] {
  return element
    .getAttributeNames()
    .filter((name) => !ANGULAR_CONTENT_ATTRIBUTE.test(name))
    .sort();
}

/** The compiled content attributes an element carries — one, for an element the compiler built. */
function contentAttributes(element: Element): readonly string[] {
  return element
    .getAttributeNames()
    .filter((name) => ANGULAR_CONTENT_ATTRIBUTE.test(name));
}

describe('AnswerBlockComponent', () => {
  it('renders one paragraph carrying the test id and the class its site passes (AC1)', () => {
    const { host } = render(ANSWER, CLASSED);
    const paragraph = theParagraph(host);

    expect(paragraph.tagName).toBe('P');
    expect(paragraph.getAttribute('data-testid')).toBe('ai-answer');
    expect(paragraph.getAttribute('class')).toBe(CLASSED);
    expect(paragraph.classList.contains(CLASSED)).toBe(true);
    expect(paragraph.textContent).toBe(ANSWER);
    // The compiled paragraph is the host's own child: nothing else is added at any site.
    expect(host.children).toHaveLength(1);
    expect(paragraph.parentElement).toBe(host);
    expect(attributeNames(paragraph)).toEqual(['class', 'data-testid']);
    // Compiled in place — the fact a runtime HTML string rendered through [innerHTML] cannot carry,
    // and the attribute `.ai-answer[_ngcontent-…]` in n1's and n2's own styles matches on.
    expect(contentAttributes(paragraph)).toHaveLength(1);
  });

  it('renders the unclassed shape for a site that passes no class (AC1)', () => {
    const { host } = render(ANSWER);
    const paragraph = theParagraph(host);

    expect(paragraph.getAttribute('data-testid')).toBe('ai-answer');
    // The four unclassed sites carry no class token at all — not `ai-answer` invented here, and no
    // empty `class` attribute either: `[class]` with '' writes nothing.
    expect(paragraph.classList).toHaveLength(0);
    expect(paragraph.hasAttribute('class')).toBe(false);
    expect(paragraph.textContent).toBe(ANSWER);
    expect(attributeNames(paragraph)).toEqual(['data-testid']);
    expect(contentAttributes(paragraph)).toHaveLength(1);
  });

  it('renders nothing at all for an empty answer — no paragraph, not an empty one (AC1)', () => {
    const { host } = render('');

    expect(paragraphs(host)).toHaveLength(0);
    expect(host.querySelectorAll('[data-testid="ai-answer"]')).toHaveLength(0);
    // No element of any kind, and no text: an empty paragraph would fail this one.
    expect(host.children).toHaveLength(0);
    expect((host.textContent ?? '').trim()).toBe('');
    expect(host.innerHTML).not.toContain('<p');
  });

  it('loses the paragraph when the answer empties, and renders it again when one returns (AC1)', () => {
    const { fixture, host } = render(ANSWER, CLASSED);
    expect(theParagraph(host).textContent?.trim()).toBe(ANSWER);

    answer(fixture, '');
    expect(paragraphs(host)).toHaveLength(0);
    expect((host.textContent ?? '').trim()).toBe('');

    answer(fixture, 'A second answer.');
    expect(theParagraph(host).textContent?.trim()).toBe('A second answer.');
  });

  it('renders an answer as text, as the interpolation it replaces does (AC1)', () => {
    const hostile = '<b>a & b</b>';
    const { host } = render(hostile, CLASSED);
    const paragraph = theParagraph(host);

    // The answer is text, never markup: no `<b>` element was built from it.
    expect(paragraph.querySelectorAll('b')).toHaveLength(0);
    expect(paragraph.innerHTML).not.toContain('<b>');
    expect(paragraph.textContent).toBe(hostile);
  });
});
