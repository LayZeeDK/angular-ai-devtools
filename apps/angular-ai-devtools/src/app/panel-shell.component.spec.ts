/**
 * The shell reaches the three services — SC3 (M072 T003), AC1-AC3.
 *
 * T002 mounted `app-panel-shell` from `app.html` and put the confirm control in it; T003 adds the
 * toast, tooltip and clipboard controls beside that one, and this spec is what proves each of them
 * is reachable from the surface a panel route already renders. It does not re-test the services —
 * their own specs drive them — it tests that the shell's controls reach them and that the panel
 * renders the result through the one outlet rather than composing a block of its own.
 *
 * The clipboard answer is reported through the toast on purpose: `copied` is a claim about a write
 * the service observed, and the shell has nowhere of its own to record it. So the two clipboard
 * tests hold both answers at the surface — `cannot-tell` with its reason, and `copied` only from a
 * service that said so — and both of them read the message the outlet drew.
 */
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import type { PanelClipboardAnswer } from './panel-clipboard.service';
import { PanelClipboardService } from './panel-clipboard.service';
import { PanelShellComponent } from './panel-shell.component';

/** One turn of the event loop, so the control's awaited answer has landed. */
function tick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** The rendered shell, with the clipboard writer replaced by the answer a test chooses. */
function renderShell(copy: (text: string) => Promise<PanelClipboardAnswer>) {
  TestBed.configureTestingModule({
    imports: [PanelShellComponent],
    providers: [{ provide: PanelClipboardService, useValue: { copy } }],
  });
  const fixture = TestBed.createComponent(PanelShellComponent);
  fixture.detectChanges();
  return fixture;
}

/** One of the shell's own controls, by the class it carries, or a refusal naming what it drew. */
function control(
  fixture: ComponentFixture<PanelShellComponent>,
  selector: string,
): HTMLButtonElement {
  const found = (
    fixture.nativeElement as HTMLElement
  ).querySelector<HTMLButtonElement>(selector);
  if (found === null) {
    throw new Error(`the shell renders no ${selector} control`);
  }
  return found;
}

/** The message the one toast outlet drew, or `null` while it draws none. */
function drawnMessage(
  fixture: ComponentFixture<PanelShellComponent>,
): string | null {
  const drawn = (
    fixture.nativeElement as HTMLElement
  ).querySelector<HTMLElement>('.panel-toast-message');
  return drawn?.textContent?.trim() ?? null;
}

describe('PanelShellComponent', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('renders the confirm control', async () => {
    await TestBed.configureTestingModule({
      imports: [PanelShellComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(PanelShellComponent);
    fixture.detectChanges();

    const buttons = Array.from(
      (fixture.nativeElement as HTMLElement).querySelectorAll('button'),
    ).map((button) => button.textContent?.trim());
    expect(buttons).toContain('Confirm action');
  });

  it('raises the one toast through PanelToastService and draws it in the one outlet', () => {
    const fixture = renderShell(() =>
      Promise.resolve({ state: 'copied' as const }),
    );
    expect(drawnMessage(fixture)).toBeNull();

    control(fixture, '.panel-shell-toast').click();
    fixture.detectChanges();

    expect(drawnMessage(fixture)).toBe('Panel shell controls are ready');
    // Drawn once, by the outlet — the shell has no paragraph of its own for the message.
    expect(
      fixture.nativeElement.querySelectorAll('.panel-toast-message'),
    ).toHaveLength(1);
  });

  it('carries the tooltip on its control and shows it on focus', () => {
    const fixture = renderShell(() =>
      Promise.resolve({ state: 'copied' as const }),
    );
    const copyButton = control(fixture, 'button[appPanelTooltip]');
    expect(copyButton.textContent?.trim()).toBe('Copy summary');

    copyButton.dispatchEvent(new FocusEvent('focus'));

    const shown = (
      fixture.nativeElement as HTMLElement
    ).querySelectorAll<HTMLElement>('.panel-tooltip');
    expect(shown).toHaveLength(1);
    expect(shown[0]?.textContent).toBe(
      'Copy the panel summary to the clipboard',
    );
  });

  it('reports the clipboard’s cannot-tell answer through the toast, never a copied claim', async () => {
    const fixture = renderShell(() =>
      Promise.resolve({
        state: 'cannot-tell' as const,
        reason: 'clipboard-unavailable' as const,
      }),
    );

    control(fixture, '.panel-shell-copy').click();
    await tick();
    fixture.detectChanges();

    expect(drawnMessage(fixture)).toBe('cannot-tell: clipboard-unavailable');
  });

  it('reports an observed copy through the toast as copied', async () => {
    let written: string | null = null;
    const fixture = renderShell((text) => {
      written = text;
      return Promise.resolve({ state: 'copied' as const });
    });

    control(fixture, '.panel-shell-copy').click();
    await tick();
    fixture.detectChanges();

    // The shell copies the panel's own summary through the one writer, and says `copied` only
    // because the service answered it.
    expect(written).toBe('Panel shell controls are ready');
    expect(drawnMessage(fixture)).toBe('Copied to the clipboard');
  });
});
