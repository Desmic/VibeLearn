// (task ST2) the loss and the way out, seen: a look run (no numbers of speed).
//   VL_LOOK=1 node tools/probes/st2-look.mjs --root <build>/out --out <folder> --size 1920x1080 --parts morning,loss,shell,way [--gap bridge] [--scene 1] [--query a=1]
// morning: the court before he comes, from the fixed lenses of SPOTS. loss: the scene (--scene 1: a still every 3 s), the first seconds of control with nothing pressed, then
// a push toward the lens, away, to both sides, then the same fixed lenses. shell, way: played on from there by keys. The lens is written down every frame: how near Zip it
// came, how long he was out of the picture (LENS lines; `faded`: nearer than 1.45 m, where the game dithers him).
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const root = arg('root'), out = arg('out'), size = arg('size', '1920x1080'), parts = arg('parts', 'loss').split(','), extra = Object.fromEntries(new URLSearchParams(arg('query', '')));
const SPOTS = { court: [[.6, 2.0, 9.4], [1.0, 1.1, -2]], low: [[-3.4, 1.3, 7.2], [1.6, 1.2, -2.6]], beds: [[-1.2, 1.7, 1.2], [5.2, .6, 4.6]] };
const recorder = () => { const R = window.__st2 = { label: 'start', F: {} }, V = window.__vlDebug.camera.position.clone();
  const f = () => { requestAnimationFrame(f); const a = window.__arcade.snapshot(), c = window.__vlDebug.camera, r = window.__vlRun; if (r.phase === 'scene' || R.off) return; V.set(a.position[0], a.position[1] + 1, a.position[2]); const d = c.position.distanceTo(V); V.project(c);
    const L = (R.F[R.label] ??= { n: 0, near: 99, faded: 0, gone: 0, run: 0, longest: 0 }); L.n++; L.near = Math.min(L.near, +d.toFixed(2)); if (d < 1.45) L.faded++; const lost = V.z > 1 || Math.abs(V.x) > .98 || Math.abs(V.y) > .98; if (lost) { L.gone++; L.run++; L.longest = Math.max(L.longest, L.run); } else L.run = 0; }; requestAnimationFrame(f); };
const back = await takeLock('st2'); let g;
const open = async (q, sub) => { g = await openGame({ root, out: `${out}/${sub}`, size, query: { film: 0, ...q, ...extra } }); await g.ev(recorder); return g; };
const label = s => g.ev(s => { window.__st2.label = s; }, s), P = () => g.ev(() => { const a = window.__arcade.snapshot(); return { zip: a.position.map(v => +v.toFixed(1)), cam: a.camera.map(v => +v.toFixed(1)) }; });
const shut = async () => { if (await g.ev(() => !!window.__vlDream.line.isOpen)) { await g.page.keyboard.press('Escape'); await g.wait(300); } };
const go = async (x, z, ms = 12000) => { for (let i = 0; i < 3; i++) { await shut(); if (await g.goTo(x, z, ms)) return true; if (!(await g.ev(() => !!window.__vlDream.line.isOpen))) return false; } return false; };
const spots = async n => { await g.ev(() => { window.__st2.off = true; }); for (const [k, [p, t]] of Object.entries(SPOTS)) { await g.ev(([p, t]) => window.__arcade.frame(p, t), [p, t]); await g.wait(900); await g.still(`${n}-spot-${k}`); } await g.ev(() => { window.__arcade.frame(null); window.__st2.off = false; }); await g.wait(400); };
const push = async (key, ms, n, every = 450) => { await label(n); await g.page.keyboard.down(key); for (let t = 0, i = 0; t < ms; t += every) { await g.wait(every); await g.still(`${n}-${i++}`); } await g.page.keyboard.up(key); await g.wait(900); await g.still(`${n}-after`); g.log(n, await P()); };
const lens = async () => { for (const [k, L] of Object.entries(await g.ev(() => window.__st2.F))) g.log('LENS', k.padEnd(14), `nearest ${L.near} m, faded ${L.faded}, out of the picture ${L.gone} (longest ${L.longest}) of ${L.n} frames`); };
const PART = {
  async morning() { await open({}, 'morning'); await g.wait(6000); await spots('morning'); await g.close(); g = null; },
  async loss() {
    await open({ run: 'warden' }, 'loss'); await g.until('scene', () => window.__vlRun.phase === 'scene', 40000); let last = 0;
    if (arg('made')) { /* things of his stand there first */ }
    for (const t0 = Date.now(); Date.now() - t0 < 200000 && !(await g.ev(() => window.__vlRun.phase === 'after'));) { if (!arg('scene') && Date.now() - last > 1300 && ['come', 'ask', 'offer', 'look', 'fall', 'gone', 'loss', 'after'].includes(await g.ev(() => window.__vlRun.step))) { last = Date.now(); await g.still('film-' + await g.ev(() => window.__vlRun.step + '-' + window.__vlRun.t)); }
      if (arg('scene') && Date.now() - last > 3000) { last = Date.now(); await g.still('scene-' + await g.ev(() => window.__vlRun.step));
      g.log('before the lens', await g.ev(() => { const D = window.__vlDebug, c = D.camera, out = {}, v = c.position.clone(), f = c.getWorldDirection(v.clone()), S = D.scene ?? D.zipRig?.root?.parent; let r = S; while (r?.parent) r = r.parent; r?.traverse(x => { if (!x.isMesh || !x.geometry) return; let p = x; while (p) { if (!p.visible) return; p = p.parent; } if (!x.isInstancedMesh && !x.geometry.boundingSphere) x.geometry.computeBoundingSphere(); const b = x.boundingSphere ?? x.geometry.boundingSphere; if (!b) return; const q = b.center.clone().applyMatrix4(x.matrixWorld), R = b.radius * x.matrixWorld.getMaxScaleOnAxis(); if (R < 3 && q.distanceTo(v) < R + 1.2 && q.clone().sub(v).dot(f) > -R) out[(x.parent?.parent?.name ?? '') + '/' + (x.parent?.name ?? '') + '/' + x.name] = +q.distanceTo(v).toFixed(2); }); return out; }).catch(e => String(e).slice(0, 90))); } await g.wait(60); }
    await shut(); for (const i of [0, 1, 2, 3]) { await g.still('free-' + i); await g.wait(700); } g.log('free', await P());
    await push('s', 2700, 'toward-lens'); await push('w', 1800, 'away'); await push('a', 1800, 'left'); await push('s', 2700, 'toward-2'); await push('d', 1800, 'right'); await push('w', 1800, 'away-2'); await lens(); await spots('after');
  },
  async shell() {
    if (!g) { await open({ run: 'warden' }, 'loss'); await g.until('after', () => window.__vlRun.phase === 'after', 200000); await g.wait(2500); }
    await label('shell'); await g.until('shell closed', () => window.__vlPlay.trap.state === 'closed', 12000); await go(.4, .9, 9000); await g.face(1.25, -2.1); await g.wait(2500); await g.lookAt(1.25, -2.1, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'));
    const s = await g.ev(() => window.__vlPlay.trap.seam.toArray()), dx = .3 - s[0], dz = 2.6 - s[2], l = Math.hypot(dx, dz); await go(s[0] + dx / l * 2.4, s[2] + dz / l * 2.4); await g.face(s[0], s[2]); await g.wait(1500); await g.still('at-the-thin-place');
    await label('wheel'); await g.setRow('pic-bell'); await g.strip('made-in-shell', 4, 700); await g.until('shell gone', () => window.__vlPlay.trap.state === 'open', 25000); await g.strip('shell-lifts', 4, 1200);
  },
  async way() {
    const has = f => g.ev(f); await label('page'); const pg = await has(() => window.__vlPlay.page.ground); if (pg) { await go(pg[0], pg[2], 8000); for (let i = 0; i < 40 && !(await has(() => window.__vlPlay.page.state === 'read')); i++) { await g.steer(pg[0], pg[2]); await g.wait(150); } }
    await g.wait(1800); await g.still('page-read'); await label('dark'); await go(3.6, 3.0); await g.wait(5000); await g.still('the-gardener'); await go(1.5, .8); await g.lookAt(1.9, -6); await g.wait(1500); await g.still('dark-from-6m'); await go(1.7, -1.0); await g.wait(900); await g.still('dark-from-3m'); await go(1.7, -2.6); await g.wait(1500); await g.still('dark-at-it');
    const lit = () => window.__vlPlay.problems.some(p => (p.id ?? p.p?.id) === 'dark' && p.solved); if (!(await has(lit))) { await go(-3.6, 2.2); await g.wait(1500); await go(1.7, -2.6); await g.say('star'); await g.strip('dark-opens', 5, 800); }
    await label('door'); await go(2.0, -5.0); await g.wait(500); await g.still('door-from-6m'); await go(2.3, -7.0); await g.wait(500); await g.still('door-from-4m'); await go(1.55, -8.55); await go(2.5, -9.6); await g.wait(1500); await g.still('door'); await g.say('bird'); await g.wait(5500); await g.still('door-open');
    await label('gap'); await g.lookAt(2.5, -20); await go(2.5, -11.0); await g.wait(2600); await g.still('lip'); await g.wait(1500); await g.still('lip-later'); await g.say(arg('gap', 'bridge')); await g.strip('gap-answer', 5, 700); if (arg('extra')) await g.wait(1000);
    await label('crossing'); await g.page.keyboard.down('w'); for (let i = 0; i < 10 && !(await has(() => window.__arcade.snapshot().position[2] < -18.5)); i++) { await g.wait(500); await g.still('crossing-' + i); if (i === 3) { await g.page.keyboard.up('w'); await g.wait(1600); await g.still('stands-over-the-air'); g.log('stands', await P()); await g.page.keyboard.down('w'); } } await g.page.keyboard.up('w');
    await go(2.5, -20, 12000); await g.wait(1500); await g.still('across'); await g.note('across');
  },
  // (task ST2, 25 Dec evening) the later starts: is anything of the Warden's still standing round the court; `reach`: over the gap from its own start, one word after another; `whole`: his scene with an umbrella and a lamp made near the old man
  async starts() {
    for (const run of ['wall', 'gate']) { await open({ run }, run); await g.wait(run === 'wall' ? 7000 : 5000); g.log('STANDS', run, await g.ev(() => { const S = window.__vlDebug.scene, on = n => { let v = 0; S.traverse(x => { if (x.name !== n) return; let q = x; while (q) { if (!q.visible) return; q = q.parent; } v++; }); return v; }; return { shell: window.__vlPlay.trap.state, shellDrawn: on('warden-trap'), light: on('warden-trap-light'), dark: on('dark-over-the-beds'), solved: window.__vlPlay.problems.map(p => [p.id, p.solved]), drain: window.__vlDrain?.k, at: window.__arcade.snapshot().position }; }));
      await g.still('where-he-stands'); await spots(run); await g.close(); g = null; }
  },
  async reach() {
    for (const w of arg('words', 'bridge,kite,boat,watermelon').split(',')) { await open({ pf3: 'gap', met: 'bridge,kite,boat,bird', hop: 0 }, 'gap-' + w); await g.wait(3500); await go(2.5, -11.0); await g.lookAt(2.5, -20); await g.wait(1200); await g.still('lip'); await label(w); await g.say(w); await g.strip('answer', 4, 900);
      const S = () => g.ev(() => { const a = window.__arcade.snapshot(), p = window.__vlPlay; return { at: a.position.map(v => +v.toFixed(2)), cam: a.camera.map(v => +v.toFixed(1)), riding: p.riding, hop: p.hopping, gap: p.problems.find(q => q.id === 'gap'), things: p.things.map(t => t.word) }; });
      g.log('ANSWER', w, await S()); await shut(); await g.page.keyboard.down('w'); for (let i = 0; i < 22; i++) { await g.wait(450); const s = await S(); g.log('AT', w, s.at.join(' '), s.riding ? 'rides' : '', 'cam', s.cam.join(' ')); if (i % 2 === 0) await g.still('over'); if (i === 3) { await g.page.keyboard.up('w'); await g.wait(1800); await g.still('lets-go'); g.log('LETS GO', w, (await S()).at.join(' ')); await g.page.keyboard.down('w'); } if (s.at[2] < -20) break; }
      await g.page.keyboard.up('w'); await g.wait(1500); await g.still('end'); g.log('END', w, await S()); await lens(); await g.close(); g = null; }
  },
  async whole() {
    await open({}, 'whole'); await g.wait(5000); await go(-2.3, 3.2, 9000); await g.face(-3.9, 4.25);
    for (const w of ['umbrella', 'lamp']) { await g.say(w); await g.wait(3500); await shut(); } await g.still('made'); await g.ev(() => window.__vlRun.come('asked')); let last = 0; for (const t0 = Date.now(); Date.now() - t0 < 240000 && !(await g.ev(() => window.__vlRun.phase === 'after'));) { if (Date.now() - last > 1500) { last = Date.now(); await g.still('w-' + await g.ev(() => window.__vlRun.step + '-' + window.__vlRun.t)); } await g.wait(60); } await g.wait(1500); await g.still('w-control');
  },
  // (task ST2) only the Warden's scene, a still about every second (1920) or as the shots come
  async film() {
    for (const [name, x, z] of arg('stands', 'mark:.2:6.2,west:-2.2:3.4').split(',').map(q => q.split(':'))) { await open({}, 'film-' + name); await g.wait(4000); await go(+x, +z, 9000).catch(e => g.log('walk', String(e))); g.log('stands', await P()); await g.wait(800); await g.ev(() => window.__vlRun.come('asked')); let last = 0;
      for (const t0 = Date.now(); Date.now() - t0 < 200000 && !(await g.ev(() => window.__vlRun.phase === 'after'));) { if (Date.now() - last > 1200) { last = Date.now(); await g.still(await g.ev(() => 'f-' + window.__vlRun.step + '-' + window.__vlRun.t)); } await g.wait(50); }
      await g.ev(([p, t]) => { window.__st2.off = true; window.__arcade.frame(p, t); }, SPOTS.low); await g.wait(1000); await g.still('spot-low');   // (what the see-through green triangle before the canopy is)
      g.log('SEEN THROUGH', await g.ev(() => { const S = window.__vlDebug.scene, C = window.__vlDebug.camera, out = []; S.traverse(x => { if (!x.isMesh || !x.geometry) return; let q = x; while (q) { if (!q.visible) return; q = q.parent; } const ms = [].concat(x.material); if (!ms.some(m => m.transparent)) return; x.geometry.computeBoundingSphere(); const c = x.geometry.boundingSphere.center.clone().applyMatrix4(x.matrixWorld), r = x.geometry.boundingSphere.radius * x.matrixWorld.getMaxScaleOnAxis(), n = c.clone().project(C); if (r > .4 && r < 6 && Math.abs(n.x) < .35 && Math.abs(n.y) < .45 && n.z < 1) out.push([x.name || x.parent?.name || x.parent?.parent?.name, c.toArray().map(v => +v.toFixed(1)).join(','), +r.toFixed(1), n.x.toFixed(2), n.y.toFixed(2)].join(' ')); }); return out.slice(0, 80); }));
      await g.close(); g = null; }
  },
};
try { for (const p of parts.includes('starts') && !parts.includes('film') ? ['film', ...parts] : parts) { console.log('── ' + p); await PART[p](); } if (g) await lens(); } catch (e) { console.log('BROKE', String(e.stack ?? e).slice(0, 700)); await g?.still('broke').catch(() => {}); process.exitCode = 1; } finally { if (g) { await lens().catch(() => {}); await g.close().catch(() => {}); } back(); console.log('ST2 LOOK ENDED'); }
