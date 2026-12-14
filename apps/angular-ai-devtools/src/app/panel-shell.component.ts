import { Component, inject, signal } from '@angular/core';
import { PanelConfirmService } from './panel-confirm.service';

@Component({
  selector: 'app-panel-shell',
  standalone: true,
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
    </section>
  `,
})
export class PanelShellComponent {
  private readonly confirm = inject(PanelConfirmService);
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
}
