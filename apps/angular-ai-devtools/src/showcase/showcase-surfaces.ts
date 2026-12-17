/**
 * The one declaration of the showcase inventory — M080 T002 (INTENT.md SC1, C2, C4, E5).
 *
 * The pattern this file copies is `app/panel-harnesses.ts` and the design system's
 * `ds/ds-components.ts:27-59`: one constant, one row per measured surface, and every suite that
 * names a claim reads it here rather than spelling it itself. A second copy of the row list would
 * let a suite pass on an inventory this milestone does not ship.
 *
 * Six rows only, in the order the six measured explainer surfaces stand in
 * `app/explainer-answer-record.spec.ts:185-225`: the six surfaces of INTENT C2 and no seventh.
 * Each row names the surface, the exported class the surface is shipped as, the selector its own
 * decorator carries verbatim, the shipped declaration's path from the repository root and the
 * `.stories.ts` story file that row's showcase story lives in. `surface` stands first in every row
 * so this declaration does not carry the four-field row shape `scripts/ds-story-variants.test.mjs`
 * counts for `DS_COMPONENTS`, which stays at five rows.
 *
 * Nothing in the panel entry imports this file, so the initial bundle moves no byte; a design-system
 * component is not a showcase row and no showcase row becomes one.
 */
export interface ShowcaseSurfaceRow {
  /** The surface name, exactly as the measured explainer surface suite spells it. */
  readonly surface: string;
  /** The exported component class the surface is shipped as. */
  readonly component: string;
  /** The selector the shipped declaration carries verbatim. */
  readonly selector: string;
  /** The shipped declaration's file path from the repository root. */
  readonly source: string;
  /** That row's `.stories.ts` story file's path from the repository root. */
  readonly story: string;
}

export const SHOWCASE_SURFACES: readonly ShowcaseSurfaceRow[] = [
  {
    surface: 'n1-update-cause',
    component: 'N1UpdateCauseComponent',
    selector: 'app-n1-update-cause',
    source: 'apps/angular-ai-devtools/src/app/n1-update-cause.component.ts',
    story: 'apps/angular-ai-devtools/src/showcase/n1-update-cause.stories.ts',
  },
  {
    surface: 'n2-signal-provenance',
    component: 'N2SignalProvenanceComponent',
    selector: 'app-n2-signal-provenance',
    source:
      'apps/angular-ai-devtools/src/app/n2-signal-provenance.component.ts',
    story:
      'apps/angular-ai-devtools/src/showcase/n2-signal-provenance.stories.ts',
  },
  {
    surface: 'n3-di-doctor',
    component: 'N3DiDoctorComponent',
    selector: 'app-n3-di-doctor',
    source: 'apps/angular-ai-devtools/src/app/n3-di-doctor.component.ts',
    story: 'apps/angular-ai-devtools/src/showcase/n3-di-doctor.stories.ts',
  },
  {
    surface: 'error-explainer',
    component: 'ErrorExplainerComponent',
    selector: 'app-error-explainer',
    source: 'apps/angular-ai-devtools/src/app/error-explainer.component.ts',
    story: 'apps/angular-ai-devtools/src/showcase/error-explainer.stories.ts',
  },
  {
    surface: 'interop',
    component: 'InteropComponent',
    selector: 'app-interop',
    source: 'apps/angular-ai-devtools/src/app/interop.component.ts',
    story: 'apps/angular-ai-devtools/src/showcase/interop.stories.ts',
  },
  {
    surface: 'stale-view',
    component: 'StaleViewComponent',
    selector: 'app-stale-view',
    source: 'apps/angular-ai-devtools/src/app/stale-view.component.ts',
    story: 'apps/angular-ai-devtools/src/showcase/stale-view.stories.ts',
  },
];
