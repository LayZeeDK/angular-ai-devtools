/**
 * The panel's one toast — SC3 (M072 T003).
 *
 * Nothing in this tree could raise a toast before this file: the measurement (`research/raw/
 * m072-ds-services-measurement.json`, `rendered.toast`) found no toast state and no toast render
 * anywhere under `apps/` or `extension/`. So this is the first definition of the behaviour, and
 * what it is for is prevention: the failure it exists to stop is a second one appearing beside it,
 * which in this panel would look like a per-surface banner, a paragraph assembled by a component,
 * or a queue nobody asked for.
 *
 * All three parts of the behaviour live here, in one definition:
 *
 * - the state: `PanelToastService` holds the one message the panel is showing, as a signal, so a
 *   surface renders from it rather than owning a copy of it;
 * - the render: `PanelToastOutletComponent` is the one element that draws it, mounted once by the
 *   shell, so no surface writes a paragraph or a block of its own for the message;
 * - the dismissal: `PanelToastService.dismiss()` is the one way it goes away, and nothing here
 *   carries a timer — a toast that vanished on a schedule the surface did not ask for would be an
 *   answer the reader never gave.
 *
 * One message at a time, replaced by the next. `show(message)` is the only entry point and it sets
 * the state rather than appending to a list, so a second call replaces the message on screen: a
 * surface cannot accumulate a queue the panel never asked for, and `panel-toast.service.spec.ts`
 * drives that call twice through the rendered outlet to hold it.
 */
import { Component, inject, Injectable, signal } from '@angular/core';

/**
 * The message the panel is showing: one string, and no field beside it. A toast carries the message
 * a surface raised and nothing else — no severity, no timer, no identifier — because each of those
 * is a second thing a surface would have to agree about before the panel could draw a sentence.
 */
export type PanelToast = {
  readonly message: string;
};

@Injectable({ providedIn: 'root' })
export class PanelToastService {
  /** The one piece of toast state in the panel: the message on screen, or `null`. */
  private readonly current = signal<PanelToast | null>(null);

  /**
   * The message on screen, read-only. A surface renders this signal and holds no message of its
   * own, which is what makes "one toast" a property of the panel rather than of one component.
   */
  readonly toast = this.current.asReadonly();

  /**
   * The one entry point. A second call replaces the message rather than stacking behind it, so the
   * panel shows the newest thing it was told and never a backlog of older ones.
   *
   * @param message the sentence the surface wants the panel to show
   */
  show(message: string): void {
    this.current.set({ message });
  }

  /** The one dismissal: the message is gone, and the outlet draws nothing. */
  dismiss(): void {
    this.current.set(null);
  }
}

/**
 * The one render of the toast: the shell mounts `<app-panel-toast>` once, and every surface's
 * message arrives through `PanelToastService`. It is deliberately the only component in this
 * milestone that draws the message — a component with a banner of its own would be a second toast
 * definition even if it shared the service, because the state would have two renderers.
 *
 * `role="status"` is the live region: a message the panel raises is announced rather than only
 * drawn, and the region is present only while there is a message to announce.
 */
@Component({
  selector: 'app-panel-toast',
  standalone: true,
  template: `
    @if (toasts.toast(); as current) {
      <p class="panel-toast-message" role="status">{{ current.message }}</p>
      <button
        type="button"
        class="panel-toast-dismiss"
        (click)="toasts.dismiss()"
      >
        Dismiss message
      </button>
    }
  `,
  styles: `
    .panel-toast-message {
      margin: 8px 0;
      background: var(--ds-color-surface, #fff);
      color: var(--ds-color-ink, #1b1f24);
      border: 1px solid var(--ds-color-border, #d6dbe1);
      padding: 8px 12px;
    }
  `,
})
export class PanelToastOutletComponent {
  protected readonly toasts = inject(PanelToastService);
}
