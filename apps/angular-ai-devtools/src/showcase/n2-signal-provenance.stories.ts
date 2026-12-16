// The N2SignalProvenanceComponent showcase story — M080 T002 (INTENT.md SC1, SC2, C5).
// story: apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts
//
// Plain CSF: no Storybook import, no play function, no live capture. The recorded data is the fact
// the surface's own suite drives it with — the same AppCounter change-detection cycle the n1
// surface is driven with, and the answer every surface is driven with — declared as plain values.
import { N2SignalProvenanceComponent } from '../app/n2-signal-provenance.component';

export default {
  title: 'Panel Showcase/n2-signal-provenance',
  component: N2SignalProvenanceComponent,
  args: {
    answer: 'The answer the record was taken with.',
    cycle: {
      cycleId: 1,
      startedAt: 0,
      trigger: { kind: 'output', listenerName: 'click' },
      checks: [
        {
          componentName: 'AppCounter',
          className: 'AppCounter',
          changeDetection: 0,
          graph: {
            nodes: [
              { id: 1, kind: 'template', label: 'AppCounter template' },
              { id: 2, kind: 'signal', label: 'count' },
            ],
            edges: [{ consumer: 1, producer: 2 }],
          },
          changedNodeIds: ['2'],
        },
      ],
    },
  },
};

export const Default = { args: {} };

export const AnswerShown = {
  args: { answer: 'The answer the record was taken with.' },
};

export const CycleRecorded = {
  args: {
    cycle: {
      cycleId: 1,
      startedAt: 0,
      trigger: { kind: 'output', listenerName: 'click' },
      checks: [
        {
          componentName: 'AppCounter',
          className: 'AppCounter',
          changeDetection: 0,
          graph: {
            nodes: [
              { id: 1, kind: 'template', label: 'AppCounter template' },
              { id: 2, kind: 'signal', label: 'count' },
            ],
            edges: [{ consumer: 1, producer: 2 }],
          },
          changedNodeIds: ['2'],
        },
      ],
    },
  },
};
