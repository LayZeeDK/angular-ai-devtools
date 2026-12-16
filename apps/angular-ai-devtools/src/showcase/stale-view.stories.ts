// The StaleViewComponent showcase story — M080 T002 (INTENT.md SC1, SC2, C5).
// story: apps/angular-ai-devtools/src/showcase/stale-view.stories.ts
//
// Plain CSF: no Storybook import, no play function, no live capture. The recorded data is the fact
// the surface's own suite drives it with — the one finding the surface's scan reports, the cart
// node's total written directly in a subscribe callback — declared as plain values.
import { StaleViewComponent } from '../app/stale-view.component';

export default {
  title: 'Panel Showcase/stale-view',
  component: StaleViewComponent,
  args: {
    answer: 'The answer the record was taken with.',
    finding: {
      nodeLabel: 'cart',
      field: 'total',
      component: 'CartComponent',
      pattern: 'direct write in subscribe callback',
    },
  },
};

export const Default = { args: {} };

export const AnswerShown = {
  args: { answer: 'The answer the record was taken with.' },
};

export const FindingReported = {
  args: {
    finding: {
      nodeLabel: 'cart',
      field: 'total',
      component: 'CartComponent',
      pattern: 'direct write in subscribe callback',
    },
  },
};
