// (task LD1, FZ1-D2) The planet's picture made the old way and the new way, compared byte for byte: node tools/probes/ld1-sky.mjs <build folder with out/>
import { registerHooks } from 'node:module'; import path from 'node:path'; import { pathToFileURL } from 'node:url';
const three = pathToFileURL(path.resolve('node_modules/three/build/three.module.js')).href;
registerHooks({ resolve: (s, c, n) => s === 'three' ? { url: three, shortCircuit: true } : n(s, c) });
const out = path.resolve(process.argv[2], 'out/src'), { planetPixels } = await import(pathToFileURL(out + '/sky-art.js').href), { mulberry32 } = await import(pathToFileURL(out + '/vendor/rng.js').href), T = await import(three);
function old() { const data = new Uint8ClampedArray(1024 * 512 * 4), r = mulberry32(493), offsets = Array.from({ length: 6 }, () => r() * 20);   // (src/sky-art.ts as it was, word for word)
  for (let y = 0; y < 512; y++) for (let x = 0; x < 1024; x++) {
    const u = x / 1024 * Math.PI * 2, v = y / 512 * Math.PI;
    let n = 0; for (let k = 0; k < 6; k++) { const f = 2 ** k; n += Math.sin(u * f + Math.sin(v * f * 1.8 + offsets[k]) * 1.7 + offsets[k]) * Math.cos(v * f * 1.3 + offsets[k]) / (f ** .65); }
    const land = T.MathUtils.smoothstep(n, -.06, .13), cloud = T.MathUtils.smoothstep(Math.sin(v * 14 + Math.sin(u * 4) * 1.2 + n), .68, .98) * .45;
    const index = (y * 1024 + x) * 4;
    for (let j = 0; j < 3; j++) { const a = [91, 136, 181][j], b = [234, 209, 175][j]; data[index + j] = (a + (b - a) * land) * (1 - cloud) + [244, 230, 216][j] * cloud; }
    data[index + 3] = 255;
  } return data; }
let t = performance.now(); const a = old(), ta = performance.now() - t; t = performance.now(); const b = planetPixels(1024, 512), tb = performance.now() - t;
let most = 0, differ = 0; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (d) differ++; if (d > most) most = d; }
console.log(`old ${ta.toFixed(0)} ms, new ${tb.toFixed(0)} ms; ${a.length} bytes, ${differ} differ, largest difference ${most}`);
