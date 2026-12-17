// The N3DiDoctorComponent showcase story — M080 T002 (INTENT.md SC1, SC2, C5).
// story: apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts
//
// Plain CSF: no Storybook import, no play function, no live capture. The recorded data is the fact
// the surface's own suite drives it with — the CartComponent DI path, two injectors one of which
// declares the CartService provider and available true — declared as plain values.
import { N3DiDoctorComponent } from '../app/n3-di-doctor.component';

export default {
  title: 'Panel Showcase/n3-di-doctor',
  component: N3DiDoctorComponent,
  args: {
    answer: 'The answer the record was taken with.',
    diPath: {
      component: 'CartComponent',
      path: [
        {
          id: 0,
          metadata: { source: 'ElementInjector', type: 'element' },
          providers: [
            { token: 'CartService', isViewProvider: false, provider: null },
          ],
        },
        {
          id: 1,
          metadata: { source: 'EnvironmentInjector', type: 'environment' },
          providers: [],
        },
      ],
      available: true,
    },
  },
};

export const Default = { args: {} };

export const AnswerShown = {
  args: { answer: 'The answer the record was taken with.' },
};

export const DiPathAvailable = {
  args: {
    diPath: {
      component: 'CartComponent',
      path: [
        {
          id: 0,
          metadata: { source: 'ElementInjector', type: 'element' },
          providers: [
            { token: 'CartService', isViewProvider: false, provider: null },
          ],
        },
        {
          id: 1,
          metadata: { source: 'EnvironmentInjector', type: 'environment' },
          providers: [],
        },
      ],
      available: true,
    },
  },
};
