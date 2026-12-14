/**
 * The panel's one tooltip — SC3 (M072 T003).
 *
 * There was no tooltip in this tree before this file: the measurement (`research/raw/
 * m072-ds-services-measurement.json`, `rendered.tooltip`) found only an ARIA role *name* in
 * `tool-registry/role-name.ts`, which is a taxonomy string and not a rendered tooltip. So this
 * directive is the first definition of the behaviour, and its job is prevention: no component sets
 * a native `title` attribute as a tooltip, and no second tooltip element is drawn beside this one.
 *
 * `[appPanelTooltip]` carries the text: a control writes the sentence it wants shown as the
 * attribute's value, and the directive draws it. The element is created, owned and removed by this
 * directive alone — no component supplies a `<span class="panel-tooltip">` of its own, so there is
 * one place a tooltip can be written and one place it can be changed.
 *
 * Shown on focus as well as hover, because a tooltip a keyboard user cannot reach is a tooltip
 * half the panel cannot read: `focus`/`blur` and `mouseenter`/`mouseleave` are the two ways in.
 * While it is shown the host carries `aria-describedby` pointing at the tooltip's own id, so a
 * screen reader reads the same sentence a sighted reader sees, and the attribute is removed with
 * the element — a stale description would outlive the tooltip it describes.
 */
import {
  Directive,
  ElementRef,
  OnDestroy,
  Renderer2,
  inject,
  input,
} from '@angular/core';

/** The class the one tooltip element carries, so a test and the guard can name it. */
export const PANEL_TOOLTIP_CLASS = 'panel-tooltip';

/** One id per directive instance, so two tooltips on one screen describe their own hosts. */
let tooltipInstances = 0;

@Directive({
  selector: '[appPanelTooltip]',
  standalone: true,
  host: {
    '(mouseenter)': 'show()',
    '(mouseleave)': 'hide()',
    '(focus)': 'show()',
    '(blur)': 'hide()',
  },
})
export class PanelTooltipDirective implements OnDestroy {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly renderer = inject(Renderer2);

  /** The tooltip element while it is shown, and `null` while it is not: one at most. */
  private element: HTMLElement | null = null;

  /** The id the host's `aria-describedby` points at, unique per instance. */
  private readonly elementId = `panel-tooltip-${++tooltipInstances}`;

  /** The sentence the control wants shown. The attribute's value is the text, and nothing else. */
  readonly text = input.required<string>({ alias: 'appPanelTooltip' });

  /** Draw the tooltip, on the first of focus or hover. A second call draws nothing twice. */
  show(): void {
    if (this.element !== null) return;

    const element = this.renderer.createElement('span') as HTMLElement;
    this.renderer.addClass(element, PANEL_TOOLTIP_CLASS);
    this.renderer.setAttribute(element, 'role', 'tooltip');
    this.renderer.setAttribute(element, 'id', this.elementId);
    this.renderer.setProperty(element, 'textContent', this.text());
    this.renderer.appendChild(this.host.nativeElement, element);

    this.renderer.setAttribute(
      this.host.nativeElement,
      'aria-describedby',
      this.elementId,
    );
    this.element = element;
  }

  /** Remove the tooltip, on the first of blur or the pointer leaving. */
  hide(): void {
    if (this.element === null) return;

    this.renderer.removeChild(this.host.nativeElement, this.element);
    this.renderer.removeAttribute(this.host.nativeElement, 'aria-describedby');
    this.element = null;
  }

  /** A host that leaves the document takes its tooltip with it, and describes nothing. */
  ngOnDestroy(): void {
    this.hide();
  }
}
