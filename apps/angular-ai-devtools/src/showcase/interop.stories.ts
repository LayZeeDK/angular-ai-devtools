// The InteropComponent showcase story — M080 T002 (INTENT.md SC1, SC2, C5).
// story: apps/angular-ai-devtools/src/showcase/interop.stories.ts
//
// Plain CSF: no Storybook import, no play function, no live capture. The recorded data is the fact
// the surface's own suite drives it with — the one-node graph the surface's processGraph argument
// carries, node-1 labelled toSignal.source with no edge — declared as plain values.
import { InteropComponent } from '../app/interop.component';

export default {
  title: 'Panel Showcase/interop',
  component: InteropComponent,
  args: {
    answer: 'The answer the record was taken with.',
    graph: {
      nodes: [{ id: 'node-1', label: 'toSignal.source' }],
      edges: [],
    },
  },
};

export const Default = { args: {} };

export const AnswerShown = {
  args: { answer: 'The answer the record was taken with.' },
};

export const GraphProcessed = {
  args: {
    graph: {
      nodes: [{ id: 'node-1', label: 'toSignal.source' }],
      edges: [],
    },
  },
};
