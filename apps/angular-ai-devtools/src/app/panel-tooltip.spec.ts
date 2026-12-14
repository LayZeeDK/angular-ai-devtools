/**
 * The tooltip, driven — SC3 (M072 T003), AC2.
 *
 * AC2 says the directive in `panel-tooltip.ts` is the only tooltip, the shell's controls carry it,
 * and it is shown on focus as well as hover. The uniqueness half is read from the source by
 * `scripts/panel-services-guard.test.mjs`; what a source scan cannot see is whether the element is
 * actually drawn, where, and once — so these three tests drive the directive on a host control.
 *
 * The two ways in are the point, not a detail: a tooltip a keyboard user cannot reach is a tooltip
 * half the panel cannot read, so `focus` is driven as well as `mouseenter`. The third test holds the
 * "no second tooltip element" half: the two entries overlapping leave one element, not two.
 */
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import { PANEL_TOOLTIP_CLASS, PanelTooltipDirective } from './panel-tooltip';

/** The one sentence the host control carries. */
const TOOLTIP_TEXT = 'Copy the panel summary to the clipboard';

@Component({
  selector: 'app-panel-tooltip-host',
  standalone: true,
  imports: [PanelTooltipDirective],
  template: `
    <button
      type="button"
      class="host-control"
      appPanelTooltip="${TOOLTIP_TEXT}"
    >
      Copy summary
    </button>
  `,
})
class TooltipHostComponent {}

/** The rendered host control, and the tooltip elements the document holds for it. */
function renderHost(): {
  readonly control: HTMLButtonElement;
  readonly tooltips: () => HTMLElement[];
} {
  TestBed.configureTestingModule({ imports: [TooltipHostComponent] });
  const fixture = TestBed.createComponent(TooltipHostComponent);
  fixture.detectChanges();
  const root = fixture.nativeElement as HTMLElement;
  const control = root.querySelector<HTMLButtonElement>('.host-control');
  if (control === null) {
    throw new Error('the tooltip host must render its one control');
  }
  return {
    control,
    tooltips: () =>
      Array.from(root.querySelectorAll<HTMLElement>(`.${PANEL_TOOLTIP_CLASS}`)),
  };
}

describe('PanelTooltipDirective', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('shows the one tooltip on focus and removes it on blur', () => {
    const host = renderHost();
    expect(host.tooltips()).toHaveLength(0);

    // Focus is the way in for a keyboard, and it is driven as a real focus event.
    host.control.dispatchEvent(new FocusEvent('focus'));

    const shown = host.tooltips();
    expect(shown).toHaveLength(1);
    expect(shown[0]?.textContent).toBe(TOOLTIP_TEXT);
    expect(shown[0]?.getAttribute('role')).toBe('tooltip');
    // While it is shown the host describes itself with it, so a screen reader reads the sentence.
    expect(host.control.getAttribute('aria-describedby')).toBe(
      shown[0]?.getAttribute('id'),
    );

    host.control.dispatchEvent(new FocusEvent('blur'));

    expect(host.tooltips()).toHaveLength(0);
    expect(host.control.hasAttribute('aria-describedby')).toBe(false);
  });

  it('shows the one tooltip on hover and removes it when the pointer leaves', () => {
    const host = renderHost();

    host.control.dispatchEvent(new MouseEvent('mouseenter'));
    const shown = host.tooltips();
    expect(shown).toHaveLength(1);
    expect(shown[0]?.textContent).toBe(TOOLTIP_TEXT);

    host.control.dispatchEvent(new MouseEvent('mouseleave'));
    expect(host.tooltips()).toHaveLength(0);
  });

  it('never draws a second tooltip element when both ways in overlap', () => {
    const host = renderHost();

    host.control.dispatchEvent(new FocusEvent('focus'));
    host.control.dispatchEvent(new MouseEvent('mouseenter'));

    // One definition, one element: a second entry adds nothing rather than a copy beside the first.
    expect(host.tooltips()).toHaveLength(1);

    // And one exit removes it: the tooltip is not held open by the second entry.
    host.control.dispatchEvent(new FocusEvent('blur'));
    expect(host.tooltips()).toHaveLength(0);
  });
});
