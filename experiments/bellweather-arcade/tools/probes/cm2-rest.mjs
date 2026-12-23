// Task CM2 (CM2-R1): the talk's lens alone, no browser: the kit's close-in and its hand-over glide run at 30 frames a second with closeInBlend's own rule (src/main.ts).
// Does the move in begin once, arrive and rest, for a turn of so many degrees.   node tools/probes/cm2-rest.mjs   (writes only to _scratch_review/cm2/game-a/rest)
import { stripTypeScriptTypes } from 'node:module'; import * as T from 'three'; import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'; import { pathToFileURL } from 'node:url'; import { resolve } from 'node:path';
const S = resolve('../../_scratch_review/cm2/game-a/rest'), src = readFileSync('src/kit/close-in.ts', 'utf8');
const old = src.replace(/k = want > k \?.*?;/, 'k = want > k ? Math.min(1, k + dt / spec.secsIn) : Math.max(0, k - dt / spec.secsOut);');
for (const [name, text] of [['before', old], ['now', src]]) {
  const js = t => stripTypeScriptTypes(t, { mode: 'transform' }); mkdirSync(S, { recursive: true });
  writeFileSync(`${S}/${name}.mjs`, js(text)); writeFileSync(`${S}/glide.mjs`, js(readFileSync('src/kit/lens-glide.ts', 'utf8')));
  const M = { ...await import(pathToFileURL(`${S}/${name}.mjs`).href), ...await import(pathToFileURL(`${S}/glide.mjs`).href) };
  for (const deg of [40, 70, 95, 130, 160]) {
    const spec = { reach: 2.4, still: .12, leave: .6, dwell: 1.05, secsIn: 1.6, secsOut: 1.1, back: 1.1, side: .55, drop: .08, between: .22, zoom: .8, face: .9, clearHero: 1.8 };
    const ci = M.createCloseIn(spec, (a, b) => a.distanceTo(b)), zip = new T.Vector3(), cam = new T.PerspectiveCamera(50, 16 / 9, .1, 100);
    const who = { id: 'a', at: new T.Vector3(0, 0, -1.6), head: new T.Vector3(0, 1.5, -1.6), facing: Math.PI };
    const glide = M.createLensGlide(cam, () => zip); let was = 0, inn = false, starts = 0, t = 0, there = 0; const dt = 1 / 30, h = deg * Math.PI / 180;
    for (; t < 12; t += dt) {
      ci.tick(dt, { pos: zip, head: 1.2, speed: 0 }, [who], false);
      cam.position.set(Math.sin(h) * 4, 1.9, Math.cos(h) * 4); cam.lookAt(0, 1.1, 0);
      const k = ci.k, n = k > .0005 && (k > was || (k === was && inn)); if (n !== inn) { inn = n; starts++; glide.start(n ? 1.3 : 1, 0, undefined, n ? 65 : 85); } was = k;
      if (n) { cam.position.copy(ci.pos); cam.lookAt(ci.look); }
      glide.after(dt); if (!there && ci.k >= .999 && cam.position.distanceTo(ci.pos) < .05) there = t;
    }
    console.log(`${name.padEnd(6)} turn from ${String(deg).padStart(3)} deg: moves begun ${starts}, there at ${there ? there.toFixed(1) + ' s' : 'NEVER'}, off after 12 s ${cam.position.distanceTo(ci.pos).toFixed(2)} m`);
  }
}
