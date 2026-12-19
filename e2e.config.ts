import type { E2EConfig } from 'e2e';
import { web } from '@e2e-dev/web';
import { google } from '@ai-sdk/google';

export default {
  tests: 'tests/**/*.spec.ts',
  targets: [{
    engine: web(),
    app: {
      url: 'http://127.0.0.1:4173',
      command: { executable: 'node', args: ['server.mjs'] },
    },
  }],
  agents: {
    default: { model: google('gemini-3.5-flash-lite') },
  },
} satisfies E2EConfig;
