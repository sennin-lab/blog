import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes asset paths relative, so dist/ works on any static host
// (GitHub Pages sub-paths, Netlify, Cloudflare Pages, plain file servers).
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', assetsDir: 'assets' },
});
