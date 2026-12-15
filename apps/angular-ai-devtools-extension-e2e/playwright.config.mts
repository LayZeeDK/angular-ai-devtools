import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './src',
  fullyParallel: false,
  workers: 1,
  reporter: [['list']],
  outputDir: join(tmpdir(), 'm074-extension-playwright-output'),
  projects: [
    {
      name: 'extension-chromium',
    },
  ],
});
