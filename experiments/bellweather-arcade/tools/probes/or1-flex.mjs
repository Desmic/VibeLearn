// (task OR1) OR1-R1: how far the Gate's old tree's leaves and the wood under them move apart in a full gust, as the kit has it and with a pad
// taking its nearest bough's share.   node tools/probes/or1-flex.mjs   Only reckons; the kit's rules are copied here (painted-foliage.ts: pfSway, flex).
import { readFileSync } from 'node:fs'; import { CatmullRomCurve3, Vector3 } from 'three';
const t = readFileSync(new URL('../../src/worlds/first-words-gate-isle.ts', import.meta.url), 'utf8'), D = JSON.parse(t.split('/*plan*/')[1].split('/*end*/')[0].replace(/^\s*\/\/.*$/gm, ''));
const PUSH = .55, DIR = [-.94, .34], sway = (f, ph, time) => { const g = 1, a = .10 * Math.sin(time * .9 + ph) + g * (.8 + .22 * Math.sin(time * 2.7 + ph * 2)); return new Vector3(DIR[0] * a, .09 * Math.sin(time * 1.15 + ph * 1.7) - .30 * g, DIR[1] * a).multiplyScalar(f * f * PUSH); };
for (const [name, k] of [['old', 1], ['rim', .85]]) { const curves = D.trees[name].boughs.slice(1).map(b => new CatmullRomCurve3(b.pts.map(p => new Vector3(...p).multiplyScalar(k)), false, 'centripetal'));
  for (const P of D.trees[name].pads) { const c = new Vector3(...P.at).multiplyScalar(k); let best = [1e9, 0, 0]; curves.forEach((q, i) => { for (let j = 0; j <= 40; j++) { const d = q.getPointAt(j / 40).distanceTo(c); if (d < best[0]) best = [d, i, j / 40]; } });
    const wood = .05 + .95 * best[2] ** 2, was = Math.min(1, Math.hypot(c.x, c.z) / 8); let m = 0; for (let s = 0; s < 60; s += .1) m = Math.max(m, sway(was, .4, s).distanceTo(sway(wood, best[1] * 1.7 + .4, s)));
    console.log(name, 'pad x', P.at[0], '| nearest bough', best[1], 'at', best[2].toFixed(2), '| share now', was.toFixed(2), 'wood', wood.toFixed(2), '| apart now', (m * 100).toFixed(0), 'cm, mended 0 cm at that place'); } }
