// Builds the prop viewer (tools/assets/propview) into PROPVIEW_OUT (default /tmp/propview-dist):
//   PROPVIEW_OUT=/tmp/pv npx vite build --config tools/assets/propview/vite.config.mjs
import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';
const here = fileURLToPath(new URL('.', import.meta.url));
export default defineConfig({ root: here, base: './', logLevel: 'warn',
  build: { outDir: process.env.PROPVIEW_OUT || '/tmp/propview-dist', emptyOutDir: true, chunkSizeWarningLimit: 4000 } });
