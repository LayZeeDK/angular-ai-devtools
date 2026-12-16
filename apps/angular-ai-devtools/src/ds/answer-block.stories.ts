// The AnswerBlockComponent stories — M078 T002 (INTENT.md SC1, SC2).
// story: apps/angular-ai-devtools/src/ds/answer-block.stories.ts
import { AnswerBlockComponent } from '../app/answer-block.component';

export default {
  title: 'Design System/AnswerBlock',
  component: AnswerBlockComponent,
  args: {
    value: 'The answer arrives as <b>text</b>, not markup — café',
    className: 'ai-answer',
  },
};

export const Default = { args: {} };

export const Unclassed = {
  args: { className: '' },
};
