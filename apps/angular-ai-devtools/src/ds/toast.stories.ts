// The PanelToastOutletComponent stories — M078 T002 (INTENT.md SC1, SC2).
// story: apps/angular-ai-devtools/src/ds/toast.stories.ts
import { PanelToastOutletComponent } from '../app/panel-toast.service';

export default {
  title: 'Design System/PanelToastOutlet',
  component: PanelToastOutletComponent,
  args: {
    message: 'Copied to the clipboard',
  },
};

export const Default = { args: {} };

export const Dismissed = {
  args: { message: '' },
};
