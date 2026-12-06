import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

// src/firebase.js re-exports the SDK from gstatic URLs, which Node cannot
// resolve. Unit tests get a stub instead; nothing under test talks to Firebase.
const stub = fileURLToPath(new URL('./tests/stubs/firebase.js', import.meta.url));

export default defineConfig({
  plugins: [
    {
      name: 'stub-firebase',
      enforce: 'pre',
      resolveId(id) {
        if (/(^|\/)firebase\.js$/.test(id)) return stub;
        return null;
      },
    },
  ],
  test: {
    environment: 'jsdom',
    include: ['tests/unit/**/*.test.js'],
  },
});
