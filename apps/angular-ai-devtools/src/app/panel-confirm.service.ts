import { inject, Injectable } from '@angular/core';
import { Dialog } from '@angular/cdk/dialog';
import { firstValueFrom } from 'rxjs';
import { PanelConfirmDialogComponent } from './panel-confirm-dialog.component';

export type PanelConfirmRequest = {
  readonly title: string;
  readonly body: string;
  readonly acceptLabel: string;
  readonly dismissLabel: string;
};

@Injectable({ providedIn: 'root' })
export class PanelConfirmService {
  private readonly dialog = inject(Dialog);

  async confirm(request: PanelConfirmRequest): Promise<boolean> {
    const ref = this.dialog.open<boolean>(PanelConfirmDialogComponent, {
      data: request,
      ariaLabel: request.title,
    });
    const result = await firstValueFrom(ref.closed);
    return result === true;
  }
}
