// Task GT2: the Gate, from the white to the game's name, in one run (?run=gate). Nothing is pressed.
//   VL_LOOK=1 node tools/probes/gt2-look.mjs 1920x1080 a        stills on the RTX, for the sheets (gt2-sheet.py)
//   VL_CHIP=intel node tools/probes/gt2-look.mjs 844x390 logic   does it load, is the old arch gone, do the calls come in order
// The scene waits (?gt2hold=1) until this says go, so none of it is over before the page can be seen.
// Frames go to _scratch_review/gt2/frames/<name>-<width>; shots.json beside them says for each what the game was doing.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [size = '844x390', name = 'a', more = ''] = process.argv.slice(2) ,   // more: 'gateface=r5&wardenword=1'
  S = 'E:/Projects/VibeLearn/_scratch_review/gt2', out = `${S}/frames/${name}-${size.split('x')[0]}`;
mkdirSync(out, { recursive: true }); process.env.TMP = process.env.TEMP = S + '/tmp';
const back = await takeLock('gt2'); let g = null;
try {
  g = await openGame({ root: `${S}/game-a/out`, out, size, query: { film: 0, run: 'gate', gt2hold: 1, ...Object.fromEntries(new URLSearchParams(more)) } });
  const settled = await g.until('the face has loaded or failed', () => ['in', 'waiting', 'failed'].includes(window.__vlGateFace?.now?.state), 120000);
  g.log('face', await g.ev(() => window.__vlGateFace?.now)); if (!settled) throw Error('the face never came');
  // which build of the face and the arch these stills show
  const { createHash } = await import('node:crypto'), { readFileSync, statSync, existsSync } = await import('node:fs');
  for (const n of ['gate-face', 'gate-face-r5', 'gate-arch-grown']) { const p = `${S}/game-a/out/props/way/${n}.glb`; g.log(n, existsSync(p) ? `${statSync(`${S}/game-a/public/props/way/${n}.glb`).mtime.toLocaleString('en-GB')}, ${statSync(p).size} bytes, sha ${createHash('sha256').update(readFileSync(p)).digest('hex').slice(0, 10)}` : 'not at ' + p); }
  await g.ev(() => { window.__gt2go = true; });
  const look = () => g.ev(() => { const r = window.__vlRun, c = window.__vlDebug.camera, a = window.__arcade.snapshot(), f = v => +v.toFixed(2);
    return { t: f(a.elapsed), n: a.frames, phase: r.phase, ...r.gateShot, cam: [c.position.x, c.position.y, c.position.z].map(f), fov: f(c.fov), zip: a.position.map(f), lab: !!window.__vlLab?.playing, labDone: r.labDone, gate: window.__vlGateFace.now, says: window.__vlGuide?.barkOf ? ['Gate', 'Zip'].map(w => window.__vlGuide.barkOf(w)).filter(Boolean) : null }; });
  const rows = [], gap = process.env.VL_CHIP === 'intel' ? 500 : 180; let n = 0, labA = false; const t0 = Date.now();
  while (Date.now() - t0 < 240000) {
    const s0 = Date.now(), r = await look(); if (r.lab && !labA && await g.ev(() => window.__vlLab.t > 7.5)) { labA = true; await g.page.screenshot({ path: `${out}/lab-withheld.jpg`, type: 'jpeg', quality: 92 }); }
    if (r.lab || (r.phase !== 'gate' && r.phase !== 'end')) { await g.wait(250); continue; }
    const f = `e-${String(n).padStart(3, '0')}.jpg`; await g.page.screenshot({ path: `${out}/${f}`, type: 'jpeg', quality: 90 }); rows.push({ i: n++, ...r, f });
    if (r.end > 15) break;
    const rest = gap - (Date.now() - s0); if (rest > 0) await g.wait(rest);
  }
  // the lab's monitor both ways: the Warden's word withheld (taken while it played, above), then with it, played again after the end
  await g.ev(() => { window.__gt2word = true; window.__vlLab.onDone = null; window.__vlLab.play(); });
  if (await g.until('the lab again', () => window.__vlLab.playing && window.__vlLab.t > 7.5, 60000)) await g.page.screenshot({ path: `${out}/lab-word.jpg`, type: 'jpeg', quality: 92 });
  writeFileSync(out + '/shots.json', '[\n' + rows.map(r => JSON.stringify(r)).join(',\n') + '\n]\n');
  g.log('stills', String(n)); g.log('calls', await g.ev(() => window.__vlGateFace.heard)); g.log('near', await g.ev(() => window.__vlRun.face)); g.log('last', rows.at(-1));
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(e => console.error(e.message)); back(); }
