/**
 * The story-explain panel surface — M077 T003 (INTENT.md SC4, SC5).
 *
 * The join that decides this surface's answer is `extension/story-explain.js` (T002):
 *
 *   storyExplain(storyIndexAnswer, storyId) -> { state, story, variants, variantCount, argsAbsence, reason, observed }
 *
 * This component is the lazy route `story-explain`'s own component. Its sample explanation is the
 * shipped join's own answer over the recorded M075 fixture index — `research/raw/m075-storybook-preview.json`
 * `fixture.storyIndex` — re-derived node-side by `story-explain.component.spec.ts`; no record is
 * read at runtime. The pure view module `src/panel/story-explain-view.ts` renders every line from
 * that answer, each line a label from its own table joined to a value the answer carries.
 *
 * The panel-local Prompt API is the panel's own `ExtensionPromptService`, never the page's. No
 * request is made on load, render or route entry: the one
 * `data-testid="explain"` affordance calls `explainFacts` exactly once on an explicit click, with
 * exactly the short fact list shaped from the explained answer's own fields — the story's `id`,
 * `title`, component and variant name, each variant row's `id` and variant name, the variant
 * count, and the named absence `no-declared-args` — and nothing else. An absence-state answer
 * offers no request and makes no call. With no prompt capability in the panel the component
 * makes no call, states the capability absence `no-language-model` and invents no answer.
 */
import { Component, computed, inject, input, signal } from '@angular/core';
import { ExtensionPromptService } from './extension-prompt.service';
import { PromptCapabilityGuidanceComponent } from './prompt-capability-guidance.component';
import {
  EXPLAINED,
  NO_LANGUAGE_MODEL,
  ON_REQUEST,
  storyExplainPanel,
  type StoryExplainAnswer,
  type StoryExplainSurface,
} from '../../../../src/panel/story-explain-view';

/**
 * The sample explanation: the shipped join's own answer over the recorded M075 fixture index
 * (`fixture.storyIndex`) and the id `storybook-fixture--default`. The spec evaluates
 * `extension/story-explain.js` from its committed text over the recorded index and holds this
 * constant field for field, so the constant is re-derived rather than typed.
 */
export const SAMPLE_EXPLANATION: StoryExplainAnswer = {
  state: 'explained',
  story: {
    id: 'storybook-fixture--default',
    title: 'Storybook Fixture — café <b>bold</b>',
    component: 'storybook-fixture',
    variant: 'default',
  },
  variants: [
    { id: 'storybook-fixture--default', variant: 'default' },
    { id: 'storybook-fixture--labeled', variant: 'labeled' },
  ],
  variantCount: 2,
  argsAbsence: 'no-declared-args',
  reason: null,
  observed: {
    storyIndexAnswer: {
      state: 'index',
      stories: [
        {
          id: 'storybook-fixture--default',
          title: 'Storybook Fixture — café <b>bold</b>',
        },
        {
          id: 'storybook-fixture--labeled',
          title: 'Storybook Fixture — café <b>bold</b>',
        },
        {
          id: 'example--default',
          title: 'storybook-fixture--labeled',
        },
      ],
    },
    storyId: 'storybook-fixture--default',
  },
};

/**
 * The short fact list the panel-local Prompt API is handed on an explicit request: shaped only
 * from the explained answer's own fields — the story's `id`, `title`, component and variant name,
 * each variant row's `id` and variant name, the variant count, and the named absence
 * `no-declared-args` — and nothing else. An answer with no explained story yields no fact.
 */
export function explainFactsOf(answer: StoryExplainAnswer): string[] {
  if (answer.state !== EXPLAINED) return [];
  const story = answer.story;
  if (story === null) return [];

  const facts: string[] = [
    `story id: ${story.id}`,
    `story title: ${story.title}`,
    `component: ${story.component}`,
    `variant: ${story.variant}`,
  ];
  for (const row of answer.variants ?? []) {
    facts.push(`variant id: ${row.id}`);
    facts.push(`variant name: ${row.variant}`);
  }
  facts.push(`variant count: ${String(answer.variantCount)}`);
  facts.push(`args absence: ${String(answer.argsAbsence)}`);
  return facts;
}

@Component({
  imports: [PromptCapabilityGuidanceComponent],
  selector: 'app-story-explain',
  template: `
    <h2>Story Explain</h2>
    <section
      class="story-explain"
      data-testid="story-explain"
      [attr.data-state]="surface().state"
    >
      @for (line of surface().lines; track $index) {
        <p class="line" data-testid="story-explain-line">{{ line }}</p>
      }
      @if (canRequest()) {
        @if (prompt.capability() === 'ready') {
          <button (click)="explain()" data-testid="explain">Explain</button>
        } @else {
          <app-prompt-capability-guidance [state]="prompt.capability()" />
        }
      }
      @if (requestSurface(); as requestState) {
        @for (line of requestState.lines; track $index) {
          <p class="line" data-testid="prompt-state-line">{{ line }}</p>
        }
      }
      @if (promptAnswerText()) {
        <p class="prompt-answer" data-testid="prompt-answer">
          {{ promptAnswerText() }}
        </p>
      }
    </section>
  `,
  styles: [
    `
      h2 {
        font-size: 14px;
        margin: 0;
      }
    `,
  ],
})
export class StoryExplainComponent {
  protected readonly prompt = inject(ExtensionPromptService);
  protected readonly answer = input<StoryExplainAnswer>(SAMPLE_EXPLANATION);
  protected readonly surface = computed<StoryExplainSurface>(() =>
    storyExplainPanel(this.answer()),
  );
  protected readonly canRequest = computed(() => {
    const answer = this.answer();
    return answer.state === EXPLAINED && answer.story !== null;
  });
  protected readonly promptAnswerText = signal<string | null>(null);
  protected readonly requestNotice = signal<string | null>(null);
  protected readonly requestSurface = computed<StoryExplainSurface | null>(
    () => {
      const state =
        this.canRequest() && this.prompt.capability() !== 'ready'
          ? NO_LANGUAGE_MODEL
          : this.requestNotice();
      if (state === null) return null;
      return storyExplainPanel({
        state,
        story: null,
        variants: null,
        variantCount: null,
        argsAbsence: null,
        reason: null,
        observed: null,
      });
    },
  );

  protected async explain(): Promise<void> {
    if (!this.canRequest()) return;
    if (this.requestNotice() === ON_REQUEST) return;

    this.promptAnswerText.set(null);
    this.requestNotice.set(ON_REQUEST);

    const capability = await this.prompt.readCapability();
    if (capability !== 'ready') {
      this.requestNotice.set(NO_LANGUAGE_MODEL);
      return;
    }

    const result = await this.prompt.explainFacts(
      explainFactsOf(this.answer()),
    );
    if (result.ok) {
      this.promptAnswerText.set(result.text);
    }
    this.requestNotice.set(null);
  }
}
