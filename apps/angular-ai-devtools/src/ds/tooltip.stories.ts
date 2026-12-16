// The PanelTooltipDirective stories — M078 T002 (INTENT.md SC1, SC2).
// story: apps/angular-ai-devtools/src/ds/tooltip.stories.ts
import { PanelTooltipDirective } from '../app/panel-tooltip';

export default {
  title: 'Design System/PanelTooltip',
  component: PanelTooltipDirective,
  args: {
    appPanelTooltip: 'Copy the panel summary to the clipboard',
  },
};

export const Default = { args: {} };

export const NonAsciiSentence = {
  args: { appPanelTooltip: 'Copiez le résumé — appuyez sur Entrée' },
};
