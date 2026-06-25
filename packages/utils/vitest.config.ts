import { defineConfig } from 'vitest/config';
import * as path from 'path';

export default defineConfig({
  resolve: {
    alias: {
      '@directus/system-data': path.resolve(__dirname, '../system-data/dist'),
      '@directus/constants': path.resolve(__dirname, '../constants/dist'),
      '@directus/schema-builder': path.resolve(__dirname, '../schema-builder/dist'),
    },
  },
  test: {
    // other test options
  },
});
