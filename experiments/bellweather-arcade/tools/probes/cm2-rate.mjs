// Task CM2 (CM2-R14): the glide alone, no browser: how fast the picture itself turns on the way back out of a talk's close shot, held to a rate and not.   node --no-warnings tools/probes/cm2-rate.mjs   (after cm2-rest.mjs, which writes the kit's glide out)
import * as T from 'three'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path'; import { readFileSync, writeFileSync } from 'node:fs';
const S = resolve('../../_scratch_review/cm2/game-a/rest'), src = readFileSync(S + '/glide.mjs', 'utf8'); writeFileSync(S + '/glide-free.mjs', src.replace('if (held) {', 'if (false) {'));
for (const [name, f] of [['before', 'glide-free'], ['now', 'glide']]) { const { createLensGlide } = await import(pathToFileURL(`${S}/${f}.mjs`).href);
  for (const [what, p, l, h] of [['beside him, looking past him', [1.3, 1.4, -1.2], [0, 1.3, -.9], 0], ['in front, 170 degrees', [.6, 1.4, -2.2], [0, 1.3, 0], 0], ['behind him, looking across', [.4, 1.5, 2.6], [-3, 1.3, 2], 0]]) {
    const cam = new T.PerspectiveCamera(45, 2.16, .1, 100), zip = new T.Vector3(), G = createLensGlide(cam, () => zip, { haste: 1 }), d = new T.Vector3(); cam.position.set(...p); cam.lookAt(...l); G.after(.033);
    G.start(1, 0, undefined, 85); let was = null, most = 0, t = 0, left = 0; const dt = 1 / 30;
    for (; t < 8; t += dt) { G.back(); cam.position.set(Math.sin(h) * 4.8, 2, Math.cos(h) * 4.8); cam.lookAt(0, 1.6, 0); if (!G.after(dt) && !left) left = t; cam.getWorldDirection(d); const y = Math.atan2(d.x, d.z); if (was !== null) most = Math.max(most, Math.abs(Math.atan2(Math.sin(y - was), Math.cos(y - was))) * 57.3 / dt); was = y; }
    console.log(name.padEnd(7), what.padEnd(32), `fastest turn of the picture ${most.toFixed(0)} deg/s, over after ${left.toFixed(1)} s`); } }
