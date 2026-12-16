// The PanelShellComponent stories — M078 T002 (INTENT.md SC1, SC2).
// story: apps/angular-ai-devtools/src/ds/shell.stories.ts
import { PanelShellComponent } from '../app/panel-shell.component';

export default {
  title: 'Design System/PanelShell',
  component: PanelShellComponent,
  args: {
    confirmTitle: 'Confirm action',
    toastMessage: 'Panel shell controls are ready',
  },
};

export const Default = { args: {} };

export const Confirming = {
  args: { confirmTitle: 'Delete the saved draft' },
};

export const ToastRaised = {
  args: { toastMessage: 'Copied to the clipboard' },
};
