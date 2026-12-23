// Builds the ground's page (task GP1) into GROUNDVIEW_OUT (default: _scratch_review/gp1/page at the repo's root)
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
const root = fileURLToPath(new URL('../../../../../', import.meta.url));
export default defineConfig({ root: here, base: './', logLevel: 'warn', publicDir: false, cacheDir: root + '_scratch_review/gp1/vite-cache',
  build: { outDir: process.env.GROUNDVIEW_OUT || root + '_scratch_review/gp1/page', emptyOutDir: true, chunkSizeWarningLimit: 4000 } });
