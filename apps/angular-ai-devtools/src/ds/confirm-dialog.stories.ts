// The PanelConfirmDialogComponent stories — M078 T002 (INTENT.md SC1, SC2).
// story: apps/angular-ai-devtools/src/ds/confirm-dialog.stories.ts
import { PanelConfirmDialogComponent } from '../app/panel-confirm-dialog.component';

export default {
  title: 'Design System/PanelConfirmDialog',
  component: PanelConfirmDialogComponent,
  args: {
    title: 'Confirm action',
    body: 'Do you want to continue with this action?',
    acceptLabel: 'Accept',
    dismissLabel: 'Dismiss',
  },
};

export const Default = { args: {} };

export const Destructive = {
  args: { title: 'Delete the saved draft', acceptLabel: 'Delete' },
};
