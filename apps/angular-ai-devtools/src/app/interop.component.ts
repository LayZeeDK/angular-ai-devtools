import { Component, inject, signal } from '@angular/core';
import {
  InteropService,
  INTEROP_LIMITATION,
  INFERRED_UNTESTED,
} from './interop.service';
import { ExtensionMessageService } from './extension-message.service';
import { ExtensionPromptService } from './extension-prompt.service';
import { AnswerBlockComponent } from './answer-block.component';
import { PromptCapabilityGuidanceComponent } from './prompt-capability-guidance.component';

@Component({
  imports: [AnswerBlockComponent, PromptCapabilityGuidanceComponent],
  selector: 'app-interop',
  providers: [InteropService],
  template: `
    <h2>Interop</h2>
    @if (ext.notSupported()) {
      <p class="unsupported" data-testid="unsupported">
        Unsupported: Angular {{ ext.notSupportedReason() }}
      </p>
    } @else if (svc.slices().length === 0) {
      <p class="empty" data-testid="empty-state">no interop findings</p>
    } @else {
      @for (s of svc.slices(); track s.sourceId) {
        <div class="slice" data-testid="interop-slice">
          <p data-testid="interop-limit">limit: {{ limitation }}</p>
          <p data-testid="interop-node">node: {{ s.sourceId }}</p>
          <p data-testid="source-node">
            source: {{ s.sourceLabel ?? s.sourceId }}
          </p>
          <p data-testid="producer">producers: {{ s.producers.join(', ') }}</p>
          <p data-testid="consumer">consumers: {{ s.consumers.join(', ') }}</p>
          <p data-testid="interop-inferred">attribution: {{ inferred }}</p>
          @if (prompt.capability() === 'ready') {
            <button (click)="explain(s)" data-testid="explain">Explain</button>
          } @else {
            <app-prompt-capability-guidance [state]="prompt.capability()" />
          }
        </div>
      }
      @if (svc.missingFact()) {
        <p class="missing" data-testid="missing-fact">
          missing fact: {{ svc.missingFact() }}
        </p>
      }
      @if (prompt.capability() === 'ready' && svc.answer()) {
        <app-answer [value]="svc.answer()!" />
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
export class InteropComponent {
  protected readonly svc = inject(InteropService);
  protected readonly ext = inject(ExtensionMessageService);
  protected readonly prompt = inject(ExtensionPromptService);
  protected readonly answer = signal<string | null>(null);
  protected readonly limitation = INTEROP_LIMITATION;
  protected readonly inferred = INFERRED_UNTESTED;

  protected async explain(s: any): Promise<void> {
    const res = await this.svc.explain(s);
    if (res.ok && res.text) this.answer.set(res.text);
  }
}
