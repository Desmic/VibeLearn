import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'bellweather-voice-pack',
    apply: 'build',
    // Match tools/build.sh after Vite has copied public/ into the actual output directory.
    writeBundle({ dir }) {
      if (dir) execFileSync(process.execPath, ['tools/lib/voice-pack.mjs', join(dir, 'voice')], { stdio: 'inherit' });
    },
  }],
});
