import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';

export default defineConfig(({ mode }) => mode === 'meme-preview' ? {
  resolve: {
    alias: { './meme-art': fileURLToPath(new URL('./src/meme-art-preview.ts', import.meta.url)) },
  },
  build: { outDir: '.s04-meme-preview' },
  server: { host: '127.0.0.1' },
  preview: { host: '127.0.0.1' },
} : {});
