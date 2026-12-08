import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

function rawMarkdownPlugin(): Plugin {
  return {
    name: 'raw-markdown',
    transform(code, id) {
      if (id.endsWith('.md')) {
        return { code: `export default ${JSON.stringify(code)};`, map: null };
      }
      return null;
    },
  };
}

export default defineConfig({
  root: path.resolve(__dirname, 'src/client'),
  publicDir: path.resolve(__dirname, 'public'),
  plugins: [rawMarkdownPlugin(), react()],
  resolve: {
    alias: {
      '@v86': path.resolve(__dirname, 'third_party/v86/build/libv86.mjs'),
    },
  },
  build: {
    outDir: path.resolve(__dirname, 'dist/client'),
    emptyOutDir: true,
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-dom')) {
            return 'vendor-react';
          }
          if (id.includes('node_modules/@xterm')) {
            return 'vendor-xterm';
          }
          if (id.includes('/runtime/engine/wgslSources')) {
            return 'aquarius-wgsl';
          }
          if (
            id.includes('/runtime/engine/webgpuRv32Driver') ||
            id.includes('/runtime/engine/browserRuntimeAdapter')
          ) {
            return 'aquarius-runtime-core';
          }
          if (id.includes('/runtime/engine/')) {
            return 'aquarius-engine-contracts';
          }
          return undefined;
        },
      },
    },
  },
  worker: {
    format: 'es',
  },
  server: {
    port: 5173,
    proxy: {
      '/signin': 'http://127.0.0.1:8787',
      '/auth': 'http://127.0.0.1:8787',
      '/signout': 'http://127.0.0.1:8787',
      '/api': 'http://127.0.0.1:8787',
      '/privacy': 'http://127.0.0.1:8787',
      '/terms': 'http://127.0.0.1:8787',
      '/wisp': {
        target: 'ws://127.0.0.1:8787',
        ws: true,
      },
    },
  },
});
