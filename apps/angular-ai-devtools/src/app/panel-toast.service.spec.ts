/**
 * The toast, driven — SC3 (M072 T003), AC1.
 *
 * AC1 has two halves and this spec holds both: the toast has exactly one definition
 * (`panel-toast.service.ts`), and a surface raises one through it. The definition half is read from
 * the source by `scripts/panel-services-guard.test.mjs`; what a source scan cannot see is whether
 * the message a surface raised reaches a reader, so these three tests drive the rendered outlet:
 * a raised message is drawn once, a second call replaces it instead of stacking behind it, and the
 * outlet's own dismissal reaches the one dismissal and draws nothing afterwards.
 *
 * The service is reached through `TestBed.inject`, the way the shell reaches it — a root provider,
 * not a component-local one — so a test that passed here would fail against a second instance.
 */
import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import {
  PanelToastOutletComponent,
  PanelToastService,
} from './panel-toast.service';

/** The rendered outlet, and the service it draws from: the panel's one toast, as a surface sees it. */
function renderToast(): {
  readonly service: PanelToastService;
  readonly host: HTMLElement;
  readonly detect: () => void;
} {
  TestBed.configureTestingModule({ imports: [PanelToastOutletComponent] });
  const fixture = TestBed.createComponent(PanelToastOutletComponent);
  fixture.detectChanges();
  return {
    service: TestBed.inject(PanelToastService),
    host: fixture.nativeElement as HTMLElement,
    detect: () => fixture.detectChanges(),
  };
}

/** The message elements the outlet drew: one at most, and none once it is dismissed. */
function messages(host: HTMLElement): HTMLElement[] {
  return Array.from(host.querySelectorAll<HTMLElement>('.panel-toast-message'));
}

describe('PanelToastService', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('draws the message a surface raised, once, in the one live region', () => {
    const toast = renderToast();

    toast.service.show('Saved the panel summary');

    toast.detect();

    const drawn = messages(toast.host);
    expect(drawn).toHaveLength(1);
    expect(drawn[0]?.textContent?.trim()).toBe('Saved the panel summary');
    // A message the panel raises is announced, not only drawn: the outlet is a live region.
    expect(drawn[0]?.getAttribute('role')).toBe('status');
  });

  it('replaces the message on a second call rather than stacking a queue', () => {
    const toast = renderToast();

    toast.service.show('First message');
    toast.detect();
    expect(messages(toast.host)).toHaveLength(1);

    toast.service.show('Second message');
    toast.detect();

    // One message at a time: the newest, never a backlog the panel did not ask for.
    const drawn = messages(toast.host);
    expect(drawn).toHaveLength(1);
    expect(drawn[0]?.textContent?.trim()).toBe('Second message');
    expect(toast.host.textContent).not.toContain('First message');
  });

  it('dismisses the message when the reader asks, and draws nothing afterwards', () => {
    const toast = renderToast();

    toast.service.show('Saved the panel summary');
    toast.detect();
    expect(messages(toast.host)).toHaveLength(1);

    // The reader's own dismissal, through the one control the outlet renders — not a timer, and
    // not a call the surface made behind the reader's back.
    const dismiss = toast.host.querySelector<HTMLButtonElement>(
      '.panel-toast-dismiss',
    );
    if (dismiss === null) {
      throw new Error('the toast outlet must render its own dismissal control');
    }
    dismiss.click();
    toast.detect();

    expect(messages(toast.host)).toHaveLength(0);
    expect(toast.service.toast()).toBeNull();
  });
});
