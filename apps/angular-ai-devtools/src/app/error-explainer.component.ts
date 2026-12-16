import { Component, inject, signal } from '@angular/core';
import { ExtensionMessageService } from './extension-message.service';
import { ExtensionPromptService } from './extension-prompt.service';
import {
  buildErrorExplainFacts,
  resolveDigest,
  shouldCallModel,
} from '../../../../src/panel/error-explainer-view';
import {
  NO_OWN_COMPONENT,
  EMPTY_STATE,
} from '../../../../src/main-world/error-capture';
import { NO_DIGEST_ENTRY } from '../../../../src/main-world/error-digest';
import errorDigest from '../../../../extension/error-digest.json';
import { AnswerBlockComponent } from './answer-block.component';
import { PromptCapabilityGuidanceComponent } from './prompt-capability-guidance.component';

@Component({
  imports: [AnswerBlockComponent, PromptCapabilityGuidanceComponent],
  selector: 'app-error-explainer',
  template: `
    <h2>Error Explainer</h2>
    @if (ext.capturedErrors().length === 0) {
      <p class="empty" data-testid="empty-state">${EMPTY_STATE}</p>
    } @else {
      @for (e of ext.capturedErrors(); track e.timestamp) {
        <div class="error" data-testid="captured-error">
          <span class="code" data-testid="error-code">{{ e.code }}</span>
          <span class="component" data-testid="owning-component">{{
            e.component ?? '${NO_OWN_COMPONENT}'
          }}</span>
          <span class="digest" data-testid="digest-entry">{{
            digestBody(e)
          }}</span>
          @if (prompt.capability() === 'ready') {
            <button (click)="explain(e)" data-testid="explain">Explain</button>
          } @else {
            <app-prompt-capability-guidance [state]="prompt.capability()" />
          }
        </div>
      }
      @if (prompt.capability() === 'ready' && answer()) {
        <app-answer [value]="answer()!" />
      }
    }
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
export class ErrorExplainerComponent {
  protected readonly ext = inject(ExtensionMessageService);
  protected readonly prompt = inject(ExtensionPromptService);
  protected readonly answer = signal<string | null>(null);

  protected digestBody(err: any): string {
    return resolveDigest(errorDigest as any, err?.code ?? null);
  }

  protected async explain(err: any): Promise<void> {
    const digest = errorDigest as any;
    if (!shouldCallModel(digest, err?.code ?? null)) {
      this.answer.set(NO_DIGEST_ENTRY);
      return;
    }
    const capability = await this.prompt.readCapability();
    if (capability !== 'ready') return;
    const facts = buildErrorExplainFacts(err, digest);
    const res = await this.prompt.explainFacts(facts);
    if (res.ok) this.answer.set(res.text);
  }
}
