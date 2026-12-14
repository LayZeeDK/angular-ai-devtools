/**
 * Shell harness — M073 T002 (INTENT.md SC1, C2, E2, E4).
 *
 * Drives the mounted `PanelShellComponent` through `PanelShellHarness`, obtained via
 * `TestbedHarnessEnvironment.loader(fixture)` in this app's own nx/vitest (jsdom) run — not a
 * browser, not an Insurance Portal page, not a Node suite. The harness reads rendered DOM inside
 * `section.panel-shell`; a control click is only proved when the harness reads the output the DOM
 * drew after it.
 *
 * Limits stated on purpose (per the task): no browser instance and no Insurance Portal page is in
 * scope. A green harness suite is not a browser proof.
 */
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { TestbedHarnessEnvironment } from '@angular/cdk/testing/testbed';
import { afterEach, describe, expect, it } from 'vitest';
import { PANEL_HARNESSES } from './panel-harnesses';
import type { PanelClipboardAnswer } from './panel-clipboard.service';
import { PanelClipboardService } from './panel-clipboard.service';
import { PanelConfirmService } from './panel-confirm.service';
import { PanelShellComponent } from './panel-shell.component';
import { PanelShellHarness } from './panel-shell.harness';

const SHELL_ROW = PANEL_HARNESSES.find(
  (row) => row.component === 'PanelShellComponent',
);
if (SHELL_ROW === undefined) {
  throw new Error(
    'PANEL_HARNESSES declares no shell row for PanelShellComponent; the spec reads its claim from the declaration',
  );
}

/** Resolves on the next macrotask so the control's awaited answer has landed (E4). */
function tick(): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, 0));
}

/** Mount the shell with a clipboard writer the test chooses. */
function renderShell(copy: (text: string) => Promise<PanelClipboardAnswer>) {
  TestBed.configureTestingModule({
    imports: [PanelShellComponent],
    providers: [{ provide: PanelClipboardService, useValue: { copy } }],
  });
  const fixture = TestBed.createComponent(PanelShellComponent);
  fixture.detectChanges();
  return fixture;
}

/**
 * The shell mounted beside a sibling node, the way `app.html` mounts it beside `<router-outlet>`.
 * The sibling is outside the shell's `.panel-shell` element; a harness that read the fixture root
 * would see it. (E2)
 */
@Component({
  standalone: true,
  imports: [PanelShellComponent],
  template: `<app-panel-shell></app-panel-shell>
    <p class="outside-shell-sibling">sibling beside the shell</p>`,
})
class ShellWithSiblingHostComponent {}

describe('PanelShellHarness (shell half of SC1, claim read from PANEL_HARNESSES)', () => {
  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('declares the shell mount as the section the mounted component actually renders (claim read from PANEL_HARNESSES)', () => {
    // The spec reads the claim it proves from the declaration rather than spelling the id.
    const declared = PANEL_HARNESSES[0];
    if (declared === undefined) throw new Error('PANEL_HARNESSES is empty');
    expect(SHELL_ROW.claim).toBe(declared.claim);
    expect(SHELL_ROW.mount).toBe('section.panel-shell');
    const fixture = renderShell(() =>
      Promise.resolve({ state: 'copied' as const }),
    );
    const host = fixture.nativeElement as HTMLElement;
    const mounted = host.querySelector('section.panel-shell');
    expect(mounted).not.toBeNull();
    // The declared mount is the element the tree ships, not an invented selector.
    expect(mounted?.getAttribute('aria-label')).toBe('Panel controls');
  });

  it('drives the toast control through the harness and reads the message the outlet drew inside section.panel-shell', async () => {
    const fixture = renderShell(() =>
      Promise.resolve({ state: 'copied' as const }),
    );
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const harness = await loader.getHarness(PanelShellHarness);

    expect(await harness.toastMessageText()).toBeNull();

    await harness.clickShowToast();

    // The reading comes from the harness (rendered DOM inside the shell), and it changed.
    expect(await harness.toastMessageText()).toBe(
      'Panel shell controls are ready',
    );
    // The outlet drew one message inside the shell section, not elsewhere.
    const section = (fixture.nativeElement as HTMLElement).querySelector(
      'section.panel-shell',
    );
    expect(section?.querySelectorAll('.panel-toast-message').length).toBe(1);
  });

  it('drives the copy control and reads the copied toast AFTER the awaited answer lands (E4 ordering)', async () => {
    let written: string | null = null;
    const fixture = renderShell((text) => {
      written = text;
      return Promise.resolve({ state: 'copied' as const });
    });
    const harness =
      await TestbedHarnessEnvironment.loader(fixture).getHarness(
        PanelShellHarness,
      );

    expect(await harness.toastMessageText()).toBeNull();

    await harness.clickCopySummary();
    // A synchronous read here would see the pre-click state (E4). The copy control awaits the
    // writer, then shows the toast; wait one turn so the awaited answer has landed, then read.
    await tick();

    expect(written).toBe('Panel shell controls are ready');
    expect(await harness.toastMessageText()).toBe('Copied to the clipboard');
  });

  it('reads the clipboard cannot-tell answer through the toast (the answer the DOM rendered, never a copied claim)', async () => {
    const fixture = renderShell(() =>
      Promise.resolve({
        state: 'cannot-tell' as const,
        reason: 'clipboard-unavailable' as const,
      }),
    );
    const harness =
      await TestbedHarnessEnvironment.loader(fixture).getHarness(
        PanelShellHarness,
      );

    await harness.clickCopySummary();
    await tick();

    expect(await harness.toastMessageText()).toBe(
      'cannot-tell: clipboard-unavailable',
    );
  });

  it('drives the confirm control and reads the rendered confirm answer (accept and dismiss)', async () => {
    const fixture = renderShell(() =>
      Promise.resolve({ state: 'copied' as const }),
    );
    const loader = TestbedHarnessEnvironment.loader(fixture);
    const harness = await loader.getHarness(PanelShellHarness);
    // The confirm gate is the real service (its dialog is opened through CDK overlay). Stub the
    // answer so the test reads the shell's rendered result, not the dialog's internals.
    const confirm = TestBed.inject(PanelConfirmService);
    let resolveAnswer!: (value: boolean) => void;
    confirm.confirm = () =>
      new Promise<boolean>((resolve) => {
        resolveAnswer = resolve;
      });

    expect(await harness.confirmAnswer()).toBeNull();

    await harness.clickConfirm();
    resolveAnswer(true);
    await tick();
    fixture.detectChanges();

    expect(await harness.confirmAnswer()).toBe(true);

    // Dismiss path: a second confirm renders false.
    confirm.confirm = () =>
      new Promise<boolean>((resolve) => {
        resolveAnswer = resolve;
      });
    await harness.clickConfirm();
    resolveAnswer(false);
    await tick();
    fixture.detectChanges();

    expect(await harness.confirmAnswer()).toBe(false);
  });

  it('confines its reading to section.panel-shell: a sibling beside the shell is outside the harness (E2 boundary)', async () => {
    // The sibling is mounted beside <app-panel-shell> the way the router outlet is in app.html.
    TestBed.configureTestingModule({
      imports: [ShellWithSiblingHostComponent],
      providers: [
        {
          provide: PanelClipboardService,
          useValue: {
            copy: () => Promise.resolve({ state: 'copied' as const }),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(ShellWithSiblingHostComponent);
    fixture.detectChanges();
    const host = fixture.nativeElement as HTMLElement;

    // The sibling exists in the fixture...
    const sibling = host.querySelector('.outside-shell-sibling');
    expect(sibling).not.toBeNull();
    expect(sibling?.textContent?.trim()).toBe('sibling beside the shell');
    // ...but it is NOT inside the shell section the harness reads.
    const section = host.querySelector('section.panel-shell');
    expect(section?.contains(sibling as Node)).toBe(false);

    // The harness finds the shell and reads only the shell's own toast (none drawn).
    const harness =
      await TestbedHarnessEnvironment.loader(fixture).getHarness(
        PanelShellHarness,
      );
    expect(await harness.toastMessageText()).toBeNull();

    // Clicking through the harness draws the toast inside the shell section — not on the sibling.
    await harness.clickShowToast();
    expect(await harness.toastMessageText()).toBe(
      'Panel shell controls are ready',
    );
    expect(
      section?.querySelector('.panel-toast-message')?.textContent?.trim(),
    ).toBe('Panel shell controls are ready');
    // The sibling never gained a toast and the harness never read it.
    expect(sibling?.querySelector('.panel-toast-message')).toBeNull();
  });
});
