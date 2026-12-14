/**
 * The one declaration of the panel harnesses — M073 T002 (INTENT.md SC1, SC3).
 *
 * `app.routes.ts` declares `PANEL_SURFACES` once and every consumer reads it; this file is the
 * same shape for the harnesses: one constant, one row per harness, and every suite that names a
 * claim reads it here rather than spelling the claim id itself. A second copy would let a suite
 * pass on a declaration this milestone does not ship.
 *
 * Two rows only. HAR-1 is the shell (`PanelShellComponent`, mounted as `section.panel-shell` by
 * the shell's own template). HAR-2 is the answer block (`AnswerBlockComponent`, mounted as
 * `app-answer` by the six explainer templates). HAR-3 (ambiguity) and HAR-4 (an action reaching
 * Angular) belong to M023's browser-driving lane, not to this milestone's harness suite.
 */
export interface PanelHarnessRow {
  /** The exported harness class name. */
  readonly harness: string;
  /** The component the harness drives. */
  readonly component: string;
  /** The element the tree ships as the harness mount — the host selector, not an invented one. */
  readonly mount: string;
  /** The HAR claim this harness carries. */
  readonly claim: string;
}

export const PANEL_HARNESSES: readonly PanelHarnessRow[] = [
  {
    harness: 'PanelShellHarness',
    component: 'PanelShellComponent',
    mount: 'section.panel-shell',
    claim: 'HAR-1',
  },
  {
    harness: 'AnswerBlockHarness',
    component: 'AnswerBlockComponent',
    mount: 'app-answer',
    claim: 'HAR-2',
  },
] as const;
