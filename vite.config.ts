import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig(({ mode }) => {
  if (mode === 'playground') {
    return {
      base: './',
      build: {
        outDir: 'dist-playground',
        emptyOutDir: true,
        minify: 'esbuild',
        sourcemap: false,
      },
    };
  }

  return {
    build: {
      lib: {
        entry: resolve(__dirname, 'src/bundle-entry.ts'),
        name: 'FourSeasonsInput',
        formats: ['iife', 'es'],
        fileName: (format) =>
          format === 'iife' ? 'four-seasons-inject.iife.js' : 'four-seasons.es.js',
      },
      outDir: 'dist',
      emptyOutDir: true,
      minify: 'esbuild',
      sourcemap: false,
    },
  };
});
