/**
 * The panel's Prompt API capability guidance — M079 T003 (INTENT SC2, C7).
 *
 * One input, `state`: the capability state word. The component renders the cited guide's
 * `missing` line and every row of `PROMPT_CAPABILITY_GUIDE[state].rows` verbatim, in the guide's
 * own order, each row under its browser label with its step text, its source address and its
 * capture date. `ready` carries no guidance and renders nothing at all.
 *
 * Every rendered value is interpolated as text, so the internal pages, flag names and step text
 * keep their exact code points and are never interpreted as markup, trimmed, case folded or
 * rewritten. The component reads only the state it is handed and the guide data it imports: it
 * performs no browser inspection, reads no page or host object, resolves no address and renders
 * nothing of its own. It lives outside the `panel-*.ts` copy-surface glob.
 */
import { Component, computed, input } from '@angular/core';
import type { PromptCapabilityState } from '../../../../src/panel/prompt-capability';
import {
  PROMPT_CAPABILITY_GUIDE,
  type PromptCapabilityGuideEntry,
} from '../../../../src/panel/prompt-capability-guide';

@Component({
  selector: 'app-prompt-capability-guidance',
  template: `
    @if (guidance(); as entry) {
      <section data-testid="capability-guidance">
        <p data-testid="capability-guidance-missing">{{ entry.missing }}</p>
        @for (row of entry.rows; track $index) {
          <p data-testid="capability-guidance-row">
            <span data-testid="capability-guidance-label">{{ row.label }}</span>
            <span data-testid="capability-guidance-step">{{ row.step }}</span>
            <span data-testid="capability-guidance-source">{{
              row.source
            }}</span>
            <span data-testid="capability-guidance-captured">{{
              row.captured
            }}</span>
          </p>
        }
      </section>
    }
  `,
})
export class PromptCapabilityGuidanceComponent {
  /** The capability state word this guidance is rendered for. */
  readonly state = input<PromptCapabilityState>('no-prompt-api');

  /** The guide entry for the state, or `null` for `ready` so nothing renders at all. */
  protected readonly guidance = computed<PromptCapabilityGuideEntry | null>(
    () => {
      const state = this.state();
      if (state === 'ready') {
        return null;
      }
      return PROMPT_CAPABILITY_GUIDE[state] ?? null;
    },
  );
}
