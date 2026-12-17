// The ErrorExplainerComponent showcase story — M080 T002 (INTENT.md SC1, SC2, C5).
// story: apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts
//
// Plain CSF: no Storybook import, no play function, no live capture. The recorded data is the fact
// the surface's own suite drives it with — the one captured NG0100 error the surface is handed —
// declared as plain values and claiming no real model answer.
import { ErrorExplainerComponent } from '../app/error-explainer.component';

export default {
  title: 'Panel Showcase/error-explainer',
  component: ErrorExplainerComponent,
  args: {
    answer: 'The answer the record was taken with.',
    error: {
      code: 'NG0100',
      message: 'expression changed after it was checked',
      component: 'CartComponent',
      timestamp: 1,
    },
  },
};

export const Default = { args: {} };

export const AnswerShown = {
  args: { answer: 'The answer the record was taken with.' },
};

export const ErrorCaptured = {
  args: {
    error: {
      code: 'NG0100',
      message: 'expression changed after it was checked',
      component: 'CartComponent',
      timestamp: 1,
    },
  },
};
