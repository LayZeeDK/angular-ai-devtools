// The one Storybook application configuration — M078 T003 (INTENT.md SC4, C1, C3, E13),
// re-baselined by M080 T005 (INTENT.md SC4): the one story glob list resolves from the
// .storybook directory to the eleven story files — the five design-system story files under
// apps/angular-ai-devtools/src/ds/ and the six showcase story files under
// apps/angular-ai-devtools/src/showcase/ — and to no other file in the tree.
export default {
  stories: ['../apps/angular-ai-devtools/src/**/*.stories.ts'],
};
