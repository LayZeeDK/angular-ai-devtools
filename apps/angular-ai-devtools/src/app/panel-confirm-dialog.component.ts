import { Component, inject } from '@angular/core';
import { DIALOG_DATA, DialogRef } from '@angular/cdk/dialog';
import type { PanelConfirmRequest } from './panel-confirm.service';

@Component({
  selector: 'app-panel-confirm-dialog',
  standalone: true,
  template: `
    <section class="panel-confirm-dialog" role="dialog" aria-modal="true">
      <h2 class="panel-confirm-title">{{ data.title }}</h2>
      <p class="panel-confirm-body">{{ data.body }}</p>
      <div class="panel-confirm-actions">
        <button type="button" class="panel-confirm-dismiss" (click)="dismiss()">
          {{ data.dismissLabel }}
        </button>
        <button type="button" class="panel-confirm-accept" (click)="accept()">
          {{ data.acceptLabel }}
        </button>
      </div>
    </section>
  `,
  styles: `
    .panel-confirm-dialog {
      display: block;
      background: var(--ds-color-surface, #fff);
      color: var(--ds-color-ink, #1b1f24);
      border: 1px solid var(--ds-color-border, #d6dbe1);
      padding: 16px;
      max-width: 28rem;
    }
    .panel-confirm-title {
      margin: 0 0 8px;
      font: inherit;
      font-weight: 600;
    }
    .panel-confirm-body {
      margin: 0 0 16px;
    }
    .panel-confirm-actions {
      display: flex;
      gap: 8px;
      justify-content: flex-end;
    }
  `,
})
export class PanelConfirmDialogComponent {
  readonly data = inject<PanelConfirmRequest>(DIALOG_DATA);
  private readonly ref = inject(
    DialogRef<boolean, PanelConfirmDialogComponent>,
  );

  dismiss(): void {
    this.ref.close(false);
  }

  accept(): void {
    this.ref.close(true);
  }
}
