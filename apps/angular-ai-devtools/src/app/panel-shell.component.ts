import { Component, inject, signal } from '@angular/core';
import { PanelClipboardService } from './panel-clipboard.service';
import { PanelConfirmService } from './panel-confirm.service';
import {
  PanelToastOutletComponent,
  PanelToastService,
} from './panel-toast.service';
import { PanelTooltipDirective } from './panel-tooltip';

/**
 * The sentence the shell's own two controls raise: one for the toast, and the text the clipboard
 * control writes. A control that composed its sentence at the call site would spread the panel's
 * wording across its template, so both read one constant.
 */
const PANEL_SUMMARY = 'Panel shell controls are ready';

@Component({
  selector: 'app-panel-shell',
  standalone: true,
  imports: [PanelToastOutletComponent, PanelTooltipDirective],
  template: `
    <section class="panel-shell" aria-label="Panel controls">
      <button type="button" class="panel-shell-confirm" (click)="openConfirm()">
        Confirm action
      </button>
      @if (lastAnswer() !== null) {
        <p class="panel-shell-confirm-result">
          Confirm answer: {{ lastAnswer() }}
        </p>
      }
      <button type="button" class="panel-shell-toast" (click)="raiseToast()">
        Show toast
      </button>
      <button
        type="button"
        class="panel-shell-copy"
        appPanelTooltip="Copy the panel summary to the clipboard"
        (click)="copySummary()"
      >
        Copy summary
      </button>
      <app-panel-toast />
    </section>
  `,
})
export class PanelShellComponent {
  private readonly confirm = inject(PanelConfirmService);
  private readonly toasts = inject(PanelToastService);
  private readonly clipboard = inject(PanelClipboardService);
  readonly lastAnswer = signal<boolean | null>(null);

  async openConfirm(): Promise<void> {
    const answer = await this.confirm.confirm({
      title: 'Confirm action',
      body: 'Do you want to continue with this action?',
      acceptLabel: 'Accept',
      dismissLabel: 'Dismiss',
    });
    this.lastAnswer.set(answer);
  }

  /** Raise the one toast through the one entry point; the outlet draws it, not this component. */
  raiseToast(): void {
    this.toasts.show(PANEL_SUMMARY);
  }

  /**
   * Copy through the one clipboard writer, and report what it answered through the one toast —
   * `copied` only if the write was observed, otherwise the `cannot-tell` reading with its reason.
   * The shell composes no paragraph of its own for either answer.
   */
  async copySummary(): Promise<void> {
    const answer = await this.clipboard.copy(PANEL_SUMMARY);
    this.toasts.show(
      answer.state === 'copied'
        ? 'Copied to the clipboard'
        : `cannot-tell: ${answer.reason}`,
    );
  }
}
