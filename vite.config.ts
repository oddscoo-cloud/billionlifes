import { defineConfig } from 'vite';

export default defineConfig({
  base: '/billionlifes/',
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{
            name: 'demographics',
            test: /wpp2024-2023\.json/,
          }],
        },
      },
    },
  },
});
