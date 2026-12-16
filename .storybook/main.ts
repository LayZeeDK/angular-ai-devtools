// The one Storybook application configuration — M078 T003 (INTENT.md SC4, C1, C3, E13).
// The one story glob list resolves from the .storybook directory to the five design-system
// story files under apps/angular-ai-devtools/src/ds/ and to no other file in the tree.
export default {
  stories: ['../apps/angular-ai-devtools/src/ds/*.stories.ts'],
};
