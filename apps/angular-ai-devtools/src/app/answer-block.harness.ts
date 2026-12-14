/**
 * HAR-2 — the answer-block harness (M073 T003, INTENT.md SC1, C2, E3).
 *
 * Drives the answer block the tree ships as the `app-answer` element (six explainer templates mount it;
 * see n1/n2/n3/error-explainer/interop/stale-view). The host is the `app-answer` element the
 * `AnswerBlockComponent` renders — the declared mount, not the fixture root and not a surface.
 *
 * The harness reads rendered DOM inside that host (`this.locatorForOptional` scopes to the host).
 * It reports the paragraph the DOM drew (its text and the class the site passed) and reports its
 * absence as a named absence — no paragraph, no `data-testid="ai-answer"` node — never as an
 * empty match. A harness that read component state would be indistinguishable from one whose
 * drive never landed (M023 N7), so every reading here comes from the rendered element.
 *
 * Obtained through `TestbedHarnessEnvironment.loader(fixture)` in the app's own nx/vitest run;
 * never constructed directly and never imported into a Node suite.
 */
import {
  ComponentHarness,
  HarnessPredicate,
  type BaseHarnessFilters,
} from '@angular/cdk/testing';
import { PANEL_HARNESSES } from './panel-harnesses';

const ANSWER_ROW = PANEL_HARNESSES.find(
  (row) => row.component === 'AnswerBlockComponent',
);
if (ANSWER_ROW === undefined) {
  throw new Error(
    'PANEL_HARNESSES declares no row for AnswerBlockComponent, so the answer-block harness has no mount to read',
  );
}
const ANSWER_MOUNT = ANSWER_ROW.mount;
const ANSWER_CLAIM = ANSWER_ROW.claim;
const ANSWER_TESTID = 'ai-answer';

interface AnswerBlockHarnessFilters extends BaseHarnessFilters {
  /** Match an answer block whose rendered paragraph carries this CSS class. */
  className?: string;
}

export interface AnswerParagraph {
  readonly text: string;
  readonly className: string;
}

export class AnswerBlockHarness extends ComponentHarness {
  /** The element the tree ships for the answer block — the declared mount, not the fixture. */
  static hostSelector = ANSWER_MOUNT;

  /**
   * Match an answer block by the attributes the block renders. The predicate's filter is read
   * from the rendered paragraph, so a no-match names the selector it was asked to satisfy and
   * the elements it examined rather than returning an empty list.
   */
  static with(options: AnswerBlockHarnessFilters = {}) {
    return new HarnessPredicate(AnswerBlockHarness, options).addOption(
      'className',
      options.className,
      async (harness, className) =>
        (await harness.paragraphClass()) === className,
    );
  }

  private readonly paragraph = this.locatorForOptional(
    `p[data-testid="${ANSWER_TESTID}"]`,
  );

  /**
   * The answer paragraph the DOM rendered, or `null` when the block rendered no paragraph.
   * An empty answer renders nothing at all (the component's `@if (value())` guard) — this
   * returns `null` for that absence, never an empty paragraph.
   */
  async renderedParagraph(): Promise<AnswerParagraph | null> {
    const element = await this.paragraph();
    if (element === null) return null;
    return {
      text: await element.text(),
      className: (await element.getAttribute('class')) ?? '',
    };
  }

  /** The paragraph text the DOM rendered, or `null` when no paragraph is rendered. */
  async paragraphText(): Promise<string | null> {
    const rendered = await this.renderedParagraph();
    return rendered === null ? null : rendered.text;
  }

  /** The paragraph class the site passed, or `null` when no paragraph is rendered. */
  async paragraphClass(): Promise<string | null> {
    const rendered = await this.renderedParagraph();
    return rendered === null ? null : rendered.className;
  }

  /**
   * A named absence when the predicate/host yields no paragraph. Reports the host selector
   * (the declared mount) and the number of `app-answer`/paragraph elements examined inside the
   * host, so a no-match is never an empty list passed off as an answer.
   */
  async absenceReport(): Promise<string> {
    const host = await this.host();
    const matches = await host.matchesSelector(ANSWER_MOUNT);
    const paragraphs = await this.locatorForAll(
      `p[data-testid="${ANSWER_TESTID}"]`,
    )();
    const hostTag = await host.getProperty<string>('tagName');
    if (!matches) {
      return (
        `no element matches ${ANSWER_MOUNT} (host <${String(hostTag).toLowerCase()}> ` +
        `does not match selector ${ANSWER_MOUNT}; ${paragraphs.length} paragraph(s) examined)`
      );
    }
    return (
      `no rendered answer paragraph inside ${ANSWER_MOUNT} ` +
      `(selector p[data-testid="${ANSWER_TESTID}"] examined ${paragraphs.length} element(s); ` +
      `claim ${ANSWER_CLAIM} expects a paragraph when value is non-empty)`
    );
  }
}
