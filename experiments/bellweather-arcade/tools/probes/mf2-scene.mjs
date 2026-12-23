// Task MF2 (from mr1-scene.mjs): the Warden's scene, several plays of it in one ticket. --plays is a JSON file: [{ name, size, at,
// zip: [x, z] (he is put there before the Warden comes), reduced: true (the game's own "less motion"), hide: "regexp" of things not drawn,
// lens: [{ from, to, pov: [toward her, up, to her side], look: [to her side, up], fov }] (a lens tried in place of the scene's) }]
//   VL_LOOK=1 node tools/probes/mf2-scene.mjs --root <build>/out --out <folder> --plays plays.json
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync, readFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const times = a => a.split(',').flatMap(s => { const [a, b, st] = s.split(':').map(Number); if (b === undefined) return [a]; const o = []; for (let v = a; v <= b + 1e-6; v += st) o.push(+v.toFixed(3)); return o; }).sort((a, b) => a - b);
const give = await takeLock('mf2');
let g;
try { for (const P of JSON.parse(readFileSync(arg('plays', ''), 'utf8'))) {
  const at = times(P.at), out = arg('out', '') + '/' + P.name, size = P.size;
  g = await openGame({ root: arg('root', ''), out, size, query: { film: 0, run: 'warden', }, stills: false });
  if (P.reduced) await g.ev(() => { const c = document.getElementById('reduced'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); c.dispatchEvent(new Event('input', { bubbles: true })); });
  await g.until('scene', () => window.__vlRun.phase === 'scene', 60000);
  if (P.zip) await g.ev(z => { const v = window.__arcade.snapshot().view; window.__arcade.pose(z[0], z[1], 0, v.pitch, v.zoom, 0); }, P.zip);
  await g.ev(({ at, P }) => {
    const D = window.__vlDebug, T = D.THREE, R = window.__mr1 = { rows: [], shots: [], done: false, blobs: 0, voice: [] }; let mira = null; const folk = [];
    D.scene.traverse(o => { if (o.name === 'Mira' && o.userData.person) mira = o; }); const p = mira.userData.person;
    const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], air = document.querySelector('canvas.air-letters');
    const v = new T.Vector3(), scr = q => { const c = v.copy(q).project(D.camera); return [+((c.x + 1) / 2).toFixed(3), +((1 - c.y) / 2).toFixed(3), +c.z.toFixed(4)]; }, b = n => p.bones[n].getWorldPosition(new T.Vector3());
    const mesh = []; mira.traverse(o => { if (o.isSkinnedMesh && o.morphTargetInfluences) mesh.push(o); });
    if (P.hide) { const re = new RegExp(P.hide); D.scene.traverse(o => { if (re.test(o.name)) o.traverse(q => { q.layers.mask = 0; }); }); }
    if (P.lens) { const rr = D.renderer, was = rr.render.bind(rr), W = new T.Vector3(); D.renderer.render = (s, c) => { const t = window.__vlRun.t, L = c === D.camera && P.lens.find(l => t >= l.from && t < l.to);
      if (L && L.z) { const z = new T.Vector3(...window.__arcade.snapshot().position), wx = P.warden ?? [.6, 17.5], to = new T.Vector3(wx[0] - z.x, 0, wx[1] - z.z).normalize(), sd = new T.Vector3(to.z, 0, -to.x), at = q => z.clone().addScaledVector(sd, q[0]).addScaledVector(to, q[2]).setY(z.y + q[1]);
        c.position.copy(at(L.z)); c.fov = L.fov; c.updateProjectionMatrix(); c.lookAt(at(L.aim)); c.updateMatrixWorld(); }
      else if (L) { const z = window.__arcade.snapshot().position, m = mira.position, to = W.set(m.x - z[0], 0, m.z - z[2]).normalize().clone(), sd = new T.Vector3(to.z, 0, -to.x);
        c.position.set(z[0], z[1] + L.pov[1], z[2]).addScaledVector(to, L.pov[0]).addScaledVector(sd, L.pov[2]); c.fov = L.fov; c.updateProjectionMatrix(); c.lookAt(m.x + sd.x * L.look[0], m.y + L.look[1], m.z + sd.z * L.look[0]); c.updateMatrixWorld(); }
      return was(s, c); }; }
    if (P.hideMat) { const re = new RegExp(P.hideMat); D.scene.traverse(o => { for (const m of [].concat(o.material ?? [])) if (re.test(m.name)) m.visible = false; }); }
    // (what is drawn at a place of the picture: the nearest things along the way there; sprites and see-through things too)
    const asks = [...(P.ask ?? [])], R0 = window.__mr1; R0.asked = [];
    const path = o => { const p = []; for (; o && p.length < 6; o = o.parent) p.push(o.name || o.type); return p.join(' < '); };
    const pick = (x, y) => { const rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), D.camera); rc.camera = D.camera; rc.layers.enableAll(); const L = []; D.scene.traverseVisible(o => { if (o.isSkinnedMesh || !(o.isMesh || o.isSprite) || !o.layers.mask) return; try { const h = []; o.raycast(rc, h); h.sort((a, b) => a.distance - b.distance); if (h[0]) L.push([+h[0].distance.toFixed(2), path(o), [].concat(o.material)[h[0].face?.materialIndex ?? 0]?.name || [].concat(o.material)[0]?.name || [].concat(o.material)[0]?.type, h[0].instanceId ?? -1]); } catch {} }); return L.sort((a, b) => a[0] - b[0]).slice(0, 9); };
    let k = 0;
    const f = () => {
      const run = window.__vlRun, t = run.t; if (run.phase !== 'scene') { R.done = true; return; }   // (the scene is over: its clock stands)
      const V = window.__vlVoice; R.voice.push([t, +(V?.level?.('Mira') ?? 0).toFixed(3), +(V?.level?.('Warden') ?? 0).toFixed(3), +(V?.level?.('Zip') ?? 0).toFixed(3), performance.now() | 0]);
      while (asks.length && t >= asks[0].at) { const a = asks.shift(); for (const q of a.pts) R0.asked.push({ t, at: q, hits: pick(...q) }); }
      if (P.hideLate) { const re = new RegExp(P.hideLate); D.scene.traverse(o => { if (re.test(o.name)) o.traverse(q => { q.layers.mask = 0; }); }); }   // (things that come later than the start)
      if (k < at.length && t >= at[k] - .004) {
        const want = at[k]; while (k < at.length && t >= at[k] - .004) k++;
        const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; const x = c.getContext('2d'); x.drawImage(gl, 0, 0, c.width, c.height); if (air) x.drawImage(air, 0, 0, c.width, c.height);
        if (document.querySelector('.cutscene')) { const h = Math.round(c.height * .075); x.fillStyle = '#0b0e16'; x.fillRect(0, 0, c.width, h); x.fillRect(0, c.height - h, c.width, h); }
        const z = window.__arcade.snapshot().position, chest = p.bones.Chest, st = chest.localToWorld(new T.Vector3(0, .05, -.1)), inf = mesh[0] ? Object.fromEntries(Object.entries(mesh[0].morphTargetDictionary).map(([n, i]) => [n, +mesh[0].morphTargetInfluences[i].toFixed(2)])) : null;
        // how high the lowest points of each foot stand over the paving she stands on (m): heel side and toe side
        const sole = {}; if (P.soles) for (const X of ['L', 'R']) { const m = mesh[0], S = m.skeleton, fi = S.bones.findIndex(q => q === p.bones['Foot' + X]), si = m.geometry.attributes.skinIndex, sw = m.geometry.attributes.skinWeight, q = new T.Vector3(), pts = [];
          for (let i = 0; i < si.count; i++) { let w = 0; for (let c = 0; c < 4; c++) if (si.getComponent(i, c) === fi) w += sw.getComponent(i, c); if (w > .5) { m.getVertexPosition(i, q); m.localToWorld(q); mira.worldToLocal(q); pts.push([q.z, q.y]); } }
          const zs = pts.map(a => a[0]), lo = Math.min(...zs), hi = Math.max(...zs), low = f => +Math.min(...pts.filter(f).map(a => a[1])).toFixed(3); sole[X] = { toe: low(a => a[0] < lo + (hi - lo) * .35), heel: low(a => a[0] > hi - (hi - lo) * .35) }; }
        const H = b('Head'), eyeAt = p.bones.Head.worldToLocal(b('EyeL')).toArray().map(q => +q.toFixed(4)), drawn = (() => { const m = mira.getObjectByName('mira-eyes'); if (!m) return null; const q = new T.Vector3(), c = new T.Vector3(); let n = 0; const pos = m.geometry.attributes.position; for (let i = 0; i < pos.count; i += 7) { m.getVertexPosition(i, q); c.add(m.localToWorld(q)); n++; } return p.bones.Head.worldToLocal(c.divideScalar(n)).toArray().map(q => +q.toFixed(4)); })();
        const row = { eyeAt, drawn, eyeInf: mesh[1] ? mesh[1].morphTargetInfluences.map(q => +q.toFixed(2)) : null, sole, want, t, step: run.step, cam: D.camera.position.toArray().map(q => +q.toFixed(2)), fov: +D.camera.fov.toFixed(1), shown: mira.visible, mira: mira.position.toArray().map(q => +q.toFixed(2)), yaw: +mira.rotation.y.toFixed(2), clip: p.acting.name, motion: p.playing.name,
          head: scr(b('Head')), handL: scr(b('HandL')), handR: scr(b('HandR')), tipL: +b('FingersL').distanceTo(st).toFixed(3), tipR: +b('FingersR').distanceTo(st).toFixed(3), zip: scr(new T.Vector3(z[0], z[1] + 1.4, z[2])), zipAt: z.map(q => +q.toFixed(2)), inf,
          lines: (window.__vlGuide?.onScreen?.() ?? []).map(l => l.who + ': ' + l.text) };
        R.rows.push(row); const i = R.shots.length; R.shots.push(null); R.blobs++; c.toBlob(bl => { R.shots[i] = { n: `t${want.toFixed(2).padStart(5, '0')}`, bl }; R.blobs--; }, 'image/jpeg', .9);
      }
      if (k >= at.length) { R.done = true; return; } requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
  }, { at, P });
  await g.page.waitForFunction(() => window.__mr1.done && !window.__mr1.blobs, null, { timeout: 300000 });
  const n = await g.ev(() => window.__mr1.shots.length);
  for (let i = 0; i < n; i++) { const s = await g.ev(async i => { const s = window.__mr1.shots[i]; const u = await new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result); f.readAsDataURL(s.bl); }); return { n: s.n, u }; }, i); writeFileSync(`${out}/${s.n}.jpg`, Buffer.from(s.u.split(',')[1], 'base64')); }
  const d = await g.ev(() => ({ rows: window.__mr1.rows, voice: window.__mr1.voice, asked: window.__mr1.asked })); writeFileSync(out + '/rows.json', JSON.stringify(d));
  for (const a of d.asked) console.log('ASK', P.name, a.t.toFixed(2), a.at.join(','), '\n   ' + a.hits.map(h => h.join(' | ')).join('\n   ')); const vs = d.voice.map((r, i) => i ? r[4] - d.voice[i - 1][4] : 0).slice(1).sort((a, b) => a - b); g.log('stills', n, 'frames', vs.length, 'median ms', vs[vs.length >> 1], 'p95', vs[Math.floor(vs.length * .95)]);
  await g.close(); g = null; }
} finally { if (g) await g.close(); give(); }
process.exit(0);
