/**
 * HAR-1 — the panel shell harness (M073 T002, INTENT.md SC1, C2).
 *
 * Drives the shell the tree ships at `apps/angular-ai-devtools/src/app/app.html:1`
 * (`<app-panel-shell></app-panel-shell>`) by reading the `section.panel-shell` element the
 * shell's own template renders (`panel-shell.component.ts`). The host is that section, not the
 * `app-panel-shell` host element and not the fixture root: the shell is mounted beside the router
 * outlet, so a harness rooted at the fixture would read the routed surface beside it.
 *
 * Every method reads inside this host element (`this.locatorFor` / `this.locatorForOptional` scope
 * to the host). The harness is obtained through `TestbedHarnessEnvironment.loader(fixture)` in the
 * app's own nx/vitest run; it is never constructed directly and never imported into a Node suite.
 */
import {
  ComponentHarness,
  HarnessPredicate,
  type BaseHarnessFilters,
} from '@angular/cdk/testing';
import { PANEL_HARNESSES } from './panel-harnesses';

const SHELL_ROW = PANEL_HARNESSES.find(
  (row) => row.component === 'PanelShellComponent',
);
if (SHELL_ROW === undefined) {
  throw new Error(
    'PANEL_HARNESSES declares no row for PanelShellComponent, so the shell harness has no mount to read',
  );
}
const SHELL_MOUNT = SHELL_ROW.mount;

interface ShellHarnessFilters extends BaseHarnessFilters {
  mount?: string;
}

export class PanelShellHarness extends ComponentHarness {
  /** The element the shell's own template renders — the declared mount, not the host or fixture. */
  static hostSelector = SHELL_MOUNT;

  /** Match a shell by the row the declaration carries, so the filter is read from the declaration. */
  static with(options: ShellHarnessFilters = {}) {
    return new HarnessPredicate(PanelShellHarness, options).addOption(
      'mount',
      options.mount,
      async (harness, mount) =>
        await (await harness.host()).matchesSelector(mount),
    );
  }

  private readonly confirmButton = this.locatorFor(
    'button.panel-shell-confirm',
  );
  private readonly toastButton = this.locatorFor('button.panel-shell-toast');
  private readonly copyButton = this.locatorFor('button.panel-shell-copy');
  private readonly confirmResult = this.locatorForOptional(
    '.panel-shell-confirm-result',
  );
  private readonly toastMessage = this.locatorForOptional(
    '.panel-toast-message',
  );

  /** Click the shell's confirm control (opens the CDK confirm dialog through the gate). */
  async clickConfirm(): Promise<void> {
    await (await this.confirmButton()).click();
  }

  /** Click the shell's toast control. */
  async clickShowToast(): Promise<void> {
    await (await this.toastButton()).click();
  }

  /** Click the shell's copy-summary control. */
  async clickCopySummary(): Promise<void> {
    await (await this.copyButton()).click();
  }

  /**
   * The confirm answer the shell rendered, or `null` before any confirm completes.
   * Reads the `.panel-shell-confirm-result` text the template prints (`Confirm answer: true/false`).
   */
  async confirmAnswer(): Promise<boolean | null> {
    const result = await this.confirmResult();
    if (result === null) return null;
    const text = (await result.text()).trim();
    if (text === 'Confirm answer: true') return true;
    if (text === 'Confirm answer: false') return false;
    throw new Error(
      `the shell rendered a confirm result this harness does not recognize: ${JSON.stringify(text)}`,
    );
  }

  /** The toast message the outlet drew inside the shell, or `null` when no toast is drawn. */
  async toastMessageText(): Promise<string | null> {
    const message = await this.toastMessage();
    if (message === null) return null;
    return (await message.text()).trim();
  }
}
