// Task MR1: the Warden's scene as it is played, frame by frame, at true speed on the RTX: at each time of --at (s of the run's own
// clock; `a:b:step` for a stretch) the picture the game has just drawn, with its lettering and its film bars, and beside it where
// the lens, her hands, her breastbone and Zip's face are on screen (rows.json, and one line a still in log.txt).
//   node tools/probes/mr1-scene.mjs --root <build>/out --out quality/mr1/before-library --mine library --size 844x390 --at 12:18:1,35.4:43:0.1
// It takes the game lock itself (never wrap it in a script that does).
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const at = arg('at', '35.4:44:0.1').split(',').flatMap(s => { const [a, b, st] = s.split(':').map(Number); if (b === undefined) return [a]; const o = []; for (let v = a; v <= b + 1e-6; v += st) o.push(+v.toFixed(3)); return o; }).sort((a, b) => a - b);
const out = arg('out', '../../_scratch_review/mr1/run'), size = arg('size', '844x390'), mine = arg('mine', ''), extra = Object.fromEntries(new URLSearchParams(arg('extra', '')));
const give = await takeLock('mr1');
let g;
try {
  g = await openGame({ root: arg('root', ''), out, size, query: { film: 0, run: 'warden', ...(mine ? { mine } : {}), ...extra }, stills: false });
  await g.until('scene', () => window.__vlRun.phase === 'scene', 60000);
  await g.ev(at => {
    const D = window.__vlDebug, T = D.THREE, R = window.__mr1 = { rows: [], shots: [], done: false, blobs: 0, voice: [] }; let mira = null; const folk = [];
    D.scene.traverse(o => { if (o.name === 'Mira' && o.userData.person) mira = o; }); const p = mira.userData.person;
    const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], air = document.querySelector('canvas.air-letters');
    const v = new T.Vector3(), scr = q => { const c = v.copy(q).project(D.camera); return [+((c.x + 1) / 2).toFixed(3), +((1 - c.y) / 2).toFixed(3), +c.z.toFixed(4)]; }, b = n => p.bones[n].getWorldPosition(new T.Vector3());
    const mesh = []; mira.traverse(o => { if (o.isSkinnedMesh && o.morphTargetInfluences) mesh.push(o); });
    let k = 0;
    const f = () => {
      const run = window.__vlRun, t = run.t; if (run.phase !== 'scene') { R.done = true; return; }   // (the scene is over: its clock stands)
      const V = window.__vlVoice; R.voice.push([t, +(V?.level?.('Mira') ?? 0).toFixed(3), +(V?.level?.('Warden') ?? 0).toFixed(3), +(V?.level?.('Zip') ?? 0).toFixed(3), performance.now() | 0]);
      if (k < at.length && t >= at[k] - .004) {
        const want = at[k]; while (k < at.length && t >= at[k] - .004) k++;
        const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; const x = c.getContext('2d'); x.drawImage(gl, 0, 0, c.width, c.height); if (air) x.drawImage(air, 0, 0, c.width, c.height);
        if (document.querySelector('.cutscene')) { const h = Math.round(c.height * .075); x.fillStyle = '#0b0e16'; x.fillRect(0, 0, c.width, h); x.fillRect(0, c.height - h, c.width, h); }
        const z = window.__arcade.snapshot().position, chest = p.bones.Chest, st = chest.localToWorld(new T.Vector3(0, .05, -.1)), inf = mesh[0] ? Object.fromEntries(Object.entries(mesh[0].morphTargetDictionary).map(([n, i]) => [n, +mesh[0].morphTargetInfluences[i].toFixed(2)])) : null;
        const row = { want, t, step: run.step, cam: D.camera.position.toArray().map(q => +q.toFixed(2)), fov: +D.camera.fov.toFixed(1), shown: mira.visible, mira: mira.position.toArray().map(q => +q.toFixed(2)), yaw: +mira.rotation.y.toFixed(2), clip: p.acting.name, motion: p.playing.name,
          head: scr(b('Head')), handL: scr(b('HandL')), handR: scr(b('HandR')), tipL: +b('FingersL').distanceTo(st).toFixed(3), tipR: +b('FingersR').distanceTo(st).toFixed(3), zip: scr(new T.Vector3(z[0], z[1] + 1.4, z[2])), zipAt: z.map(q => +q.toFixed(2)), inf,
          lines: (window.__vlGuide?.onScreen?.() ?? []).map(l => l.who + ': ' + l.text) };
        R.rows.push(row); const i = R.shots.length; R.shots.push(null); R.blobs++; c.toBlob(bl => { R.shots[i] = { n: `t${want.toFixed(2).padStart(5, '0')}`, bl }; R.blobs--; }, 'image/jpeg', .9);
      }
      if (k >= at.length) { R.done = true; return; } requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }, at);
  await g.page.waitForFunction(() => window.__mr1.done && !window.__mr1.blobs, null, { timeout: 120000 });
  const n = await g.ev(() => window.__mr1.shots.length);
  for (let i = 0; i < n; i++) { const s = await g.ev(async i => { const s = window.__mr1.shots[i]; const u = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(s.bl); }); return { n: s.n, u }; }, i); writeFileSync(`${out}/${s.n}.jpg`, Buffer.from(s.u.split(',')[1], 'base64')); }
  const d = await g.ev(() => ({ rows: window.__mr1.rows, voice: window.__mr1.voice })); writeFileSync(out + '/rows.json', JSON.stringify(d));
  const vs = d.voice.map((r, i) => i ? r[4] - d.voice[i - 1][4] : 0).slice(1).sort((a, b) => a - b); g.log('stills', n, 'frames', vs.length, 'median ms', vs[vs.length >> 1], 'p95', vs[Math.floor(vs.length * .95)]);
} finally { if (g) await g.close(); give(); }
process.exit(0);
