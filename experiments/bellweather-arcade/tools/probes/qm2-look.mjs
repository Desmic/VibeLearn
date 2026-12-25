// Task QM2: the quick mends, watched. node tools/probes/qm2-look.mjs <build>/out <out dir> <size> <todo, comma>
//   look (VL_LOOK=1):         made   "a red kite" from several moments, "blue dragon", "red dog"        lifts  the words taken from people and given back, with their height in px, overlaps and facing
//   logic (VL_CHIP=intel):    guess  "bell" then "light" before she answers: no bell comes; same: "bell" twice: it comes      retry  the kite's model fails once (and always): a model or a box
//   look:   light  the stars, the glowing house, the red kite     gardener  (after lifts, same game) "bell" at the thin place: is she in the picture as she speaks
//   logic:  keys   his say line opened by a mouse click, by a finger, by Enter and then a drag: do real keys reach it
//                             walker one who stands at the edge of a kept-clear place as it ends: does the head let go
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'made'] = process.argv.slice(2), C = [.3, 2.6], SEAM = -.8, ang = r => [C[0] + Math.cos(SEAM) * r, C[1] + Math.sin(SEAM) * r];
const back = await takeLock('qm2'); let g;
const open = async (name, query = {}, prep = null, left = 3) => { try { g = await openGame({ root, out: out + '/' + name, size, query: { film: 0, music: 0, voices: 0, ...query }, prep }); return g; } catch (e) { if (!left) throw e; console.error('NOT OPENED', name, String(e.message).slice(0, 90), 'again'); await new Promise(r => setTimeout(r, 20000)); return open(name, query, prep, left - 1); } };
const shut = async () => { await g.close(); g = null; };
const shell = async () => { await g.until('scene', () => window.__vlRun.phase === 'scene', 90000); await g.until('after', () => window.__vlRun.phase === 'after', 200000); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 30000); await g.wait(800); };
try { for (const job of todo.split(',')) {
  if (job === 'made') {
    await open('kite'); await g.wait(4500); await g.say('a red kite'); await g.wait(2500); for (let i = 0; i < 4; i++) { await g.still('kite' + i); await g.wait(1600); } await shut();
    await open('others'); await g.wait(4500); await g.say('blue dragon'); await g.wait(3500); await g.still('dragon'); await shut();
    await open('dog'); await g.wait(4500); await g.say('red dog'); await g.wait(2500); await g.still('dog'); await shut();
  }
  if (job === 'light' || job === 'light2' || job === 'light3') {
    for (const [name, line, waits] of job === 'light3' ? [['star', 'star', 1], ['blue-star', 'blue star', 2], ['glowing-star', 'glowing star', 1], ['house', 'house', 1], ['glowing-house', 'glowing house', 2], ['mushroom', 'mushroom', 1], ['glowing-mushroom', 'glowing mushroom', 1]] : job === 'light2' ? [['blue-star', 'blue star', 2], ['glowing-star', 'glowing star', 1], ['glowing-house', 'glowing house', 1], ['gold-moon', 'gold moon', 1], ['glowing-mushroom', 'glowing mushroom', 1]] : [['star', 'star', 1], ['gold-star', 'gold star', 1], ['blue-star', 'blue star', 2], ['crystal-star', 'crystal star', 1], ['house', 'house', 1], ['glowing-house', 'glowing house', 2], ['red-kite', 'a red kite', 2]]) {
      await open('light-' + name); await g.wait(4500); await g.say(line); await g.wait(2800); for (let i = 0; i < waits; i++) { await g.still(name + i); await g.wait(1400); }
      g.log('LIGHT', name, await g.ev(() => { const out = []; window.__vlPlay.root.traverse(o => { if (o.isMesh && o.material?.emissive && o.material.vertexColors) { const m = o.material, h = q => q.getHexString(), k = `${m.name || o.name} paint ${h(m.color)} light ${h(m.emissive)} x${m.emissiveIntensity.toFixed(2)}${m.userData.keep ? ' keep' : ''}`; if (!out.includes(k) && out.length < 12) out.push(k); } }); return out; })); await shut();
    }
  }
  if (job === 'keys') {
    const chest = () => g.ev(() => { const D = window.__vlDebug, z = window.__arcade.snapshot().position, v = new D.THREE.Vector3(z[0], z[1] + .85, z[2]).project(D.camera), r = document.querySelector('canvas').getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (.5 - v.y * .5) * r.height]; });
    const st = () => g.ev(() => ({ open: window.__vlDream.line.isOpen, text: window.__vlDream.line.text, focus: !!document.activeElement?.matches('.say-input'), zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)), things: window.__vlPlay.things.map(t => t.word) }));
    for (const how of ['mouse', 'finger', 'enter-drag']) { await open('keys-' + how); await g.until('his first line opens by itself', () => window.__vlDream.line.isOpen, 25000); await g.page.keyboard.press('Escape'); await g.until('shut', () => !window.__vlDream.line.isOpen, 5000); await g.wait(1500); const c = await chest();
      const start = async () => { if (how === 'mouse') await g.page.mouse.click(...await chest()); else if (how === 'finger') await g.page.touchscreen.tap(...await chest()); else { await g.page.keyboard.press('Enter'); await g.wait(400); await g.page.mouse.move(600, 120); await g.page.mouse.down(); await g.page.mouse.move(430, 130, { steps: 8 }); await g.page.mouse.up(); } await g.wait(500); };
      await start(); g.log('KEYS', how, 'opened', await st(), c); await g.page.keyboard.type('boat', { delay: 70 }); g.log('KEYS', how, 'typed', await st()); await g.page.keyboard.press('Enter'); await g.wait(4500); const a = await st(); g.log('RESULT keys', how, 'boat made:', a.things.includes('boat'), a);
      await start(); const b = await st(); await g.page.keyboard.press('Escape'); await g.wait(500); const e = await st(); g.log('RESULT keys', how, 'Escape closes it:', b.open && !e.open, 'game paused:', await g.ev(() => !document.getElementById('menu')?.hidden)); await shut(); }
  }
  if (job === 'lifts') {
    await open('lifts', { run: 'warden' });
    await g.ev(() => { const D = window.__vlDebug, T = D.THREE, rr = D.renderer, was = rr.render, W = window.__qm2 = { rows: [], off: 0, drawn: 0, now: [] }, v = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(), p = new T.Vector3();
      const seen = new WeakSet(), wasAdd = D.scene.add.bind(D.scene); D.scene.add = (...a) => { for (const m of a) if (m.userData?.word && m.isMesh && !seen.has(m)) { seen.add(m); m.onAfterRender = (_r, _s, c) => { if (c !== D.camera) return; W.drawn2 = (W.drawn2 ?? 0) + 1; m.matrixWorld.decompose(p, q, s); if (q.angleTo(c.quaternion) > .02) W.off2 = (W.off2 ?? 0) + 1; }; } return wasAdd(...a); };
      let mira = null; D.scene.traverse(o => { if (o.name === 'Mira' && o.userData.person) mira = o; }); const F = W.feet = { secs: 0, way: 0, slid: 0, rows: 0 }, at = {}, last = {}; let was0 = 0, body = new T.Vector3();
      const feet = now => { const dt = (now - was0) / 1000; was0 = now; const b = mira.userData.person.bones; for (const k of ['FootL', 'FootR']) (at[k] ??= new T.Vector3(), b[k].getWorldPosition(at[k])); if (mira.userData.stepping && last.on && dt < .1) { const low = at.FootL.y < at.FootR.y ? 'FootL' : 'FootR', w = Math.hypot(mira.position.x - body.x, mira.position.z - body.z); if (w < .3 && w / dt > .3) { F.secs += dt; F.way += w; F.slid += Math.hypot(at[low].x - last[low].x, at[low].z - last[low].z); F.rows++; } } last.on = !!mira.userData.stepping; body.copy(mira.position); for (const k in at) (last[k] ??= new T.Vector3()).copy(at[k]); requestAnimationFrame(feet); }; if (mira?.userData.person.bones?.FootL) requestAnimationFrame(feet);
      rr.render = function (sc, c) { const r = was.call(this, sc, c); if (sc !== D.scene || c !== D.camera) return r; const now = [];
        for (const m of D.scene.children) if (m.userData.word && m.visible && m.isMesh) { m.matrixWorld.decompose(p, q, s); v.copy(p).project(c); if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) continue; W.drawn++;
          const a = q.angleTo(c.quaternion); if (a > .02) W.off++; const k = innerHeight / (2 * p.distanceTo(c.position) * Math.tan(c.fov * Math.PI / 360)), g = m.geometry.parameters; now.push({ w: m.userData.word, x: (v.x * .5 + .5) * innerWidth, y: (.5 - v.y * .5) * innerHeight, h: g.height * s.x * k, wide: g.width * s.x * k * .6, turned: +a.toFixed(2) }); }
        W.now = now; return r; }; });
    const S = () => g.ev(() => { const W = window.__qm2, n = W.now; let over = 0; for (let i = 0; i < n.length; i++) for (let j = 0; j < i; j++) if (Math.abs(n[i].x - n[j].x) < (n[i].wide + n[j].wide) / 2 && Math.abs(n[i].y - n[j].y) < (n[i].h + n[j].h) * .3) over++; const h = n.map(q => q.h).sort((a, b) => a - b); return { phase: window.__vlRun.phase, step: window.__vlRun.step, t: window.__vlRun.t, n: n.length, over, least: h[0]?.toFixed(1), mid: h[h.length >> 1]?.toFixed(1), most: h.at(-1)?.toFixed(1), drawn: W.drawn, off: W.off, drawn2: W.drawn2, off2: W.off2, feet: W.feet }; });
    await g.until('scene', () => window.__vlRun.phase === 'scene', 90000); let end = 0, k = 0;
    for (const t0 = Date.now(); Date.now() - t0 < 200000;) { const s = await S(); if (s.n) { g.log('LIFTS', s); await g.still('lift' + k++); await g.wait(250); } else if (s.t > 39.4 && s.t < 41) { await g.still('feet' + s.t); } else await g.wait(60); if (s.phase === 'after') { end ||= Date.now(); if (Date.now() - end > 9000) break; } }
    g.log('LIFTS whole run', await S());
    if (todo.includes('gardener')) { await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 30000); await g.wait(600); if (!await g.goTo(...ang(4.4), 20000)) { await g.goTo(1.3, 1.0, 9000); await g.goTo(...ang(4.4), 20000); } await g.lookAt(...ang(6.2)); await g.wait(800); await g.still('garden-before'); await g.say('bell');
      for (let i = 0; i < 12; i++) { await g.still('garden' + i); g.log('GARDENER', await g.ev(() => { const D = window.__vlDebug, G = window.__vlLife.person('bed'), says = window.__vlGuide.barkOf('Gardener'); if (!G) return { says }; const v = G.head.getWorldPosition(new D.THREE.Vector3()).project(D.camera); return { says, inPicture: v.z < 1 && Math.abs(v.x) < 1 && Math.abs(v.y) < 1, x: +v.x.toFixed(2), z: +v.z.toFixed(3) }; })); await g.wait(500); } }
    await shut();
  }
  if (job === 'guess' || job === 'same' || job === 'alone') {
    await open(job, { run: 'warden' }); await shell(); if (!await g.goTo(...ang(4.4), 20000)) { await g.goTo(1.3, 1.0, 9000); await g.goTo(...ang(4.4), 20000); }
    const st = () => g.ev(() => { const p = window.__vlPlay; return { shell: p.trap.state, page: p.page.state, things: p.things.map(t => t.word), lent: p.borrowed.map(b => b[0]), letters: p.blocks.length, gardener: window.__vlGuide.barkOf('Gardener') }; });
    g.log('BEFORE', job, await st()); await g.say('bell'); await g.wait(500); if (job === 'guess') await g.say('light'); if (job === 'same') await g.say('bell'); g.log('SAID', await st());
    let rose = false; for (let i = 0; i < 44; i++) { const s = await st(); g.log('  ', s); if (s.things.includes('bell')) rose = true; await g.wait(600); } g.log('RESULT', job, 'a bell came by itself:', rose); await shut();
  }
  if (job === 'retry') for (const [name, fails] of [['once', 1], ['always', 99]]) {
    let asked = 0; await open('retry-' + name, {}, p => p.route('**/props/made/kite.glb', r => ++asked <= fails ? r.fulfill({ status: 503, body: '' }) : r.fallback()));
    await g.wait(12000); await g.say('kite'); await g.wait(4000);
    g.log('RESULT retry', name, 'asked', asked, await g.ev(() => window.__vlPlay.root.children.filter(c => c.type === 'Group' && c.children[0]?.type === 'Group' && !c.name).map(k => { let n = 0; k.traverse(o => { if (o.isMesh) n++; }); return n; }))); await shut();
  }
  if (job === 'walker') {
    await open('walker'); await g.wait(3000);
    const r = await g.ev(async () => { const D = window.__vlDebug, L = D.scene.getObjectByName('painted-life'), T = D.THREE; let clear = null; Object.defineProperty(L.userData, 'clear', { get: () => clear, set() {}, configurable: true });
      const wait = ms => new Promise(r => setTimeout(r, ms)), rows = [], folk = []; for (const k of ['stroll-a', 'stroll-b']) void k;
      const all = []; L.traverse(o => { const p = o.userData.person; if (p?.lookAt && !all.includes(p)) all.push(p); }); const calls = new Map(); for (const p of all) { const w = p.lookAt.bind(p); calls.set(p, []); p.lookAt = q => { calls.get(p).push(q ? [+q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2)] : null); w(q); }; }
      const was = new Map(all.map(p => [p, p.root.position.clone()])); await wait(1500); const walkers = all.filter(p => p.root.position.distanceTo(was.get(p)) > .25); rows.push('walkers ' + walkers.length + ' of ' + all.length); if (!walkers.length) return rows;
      const w = walkers[0], dir = w.root.position.clone().sub(was.get(w)).setY(0).normalize(); clear = { at: w.root.position.clone().addScaledVector(dir, 2.2), r: 2 }; const at = clear.at;
      let stood = false; for (let i = 0; i < 100 && !stood; i++) { await wait(50); stood = calls.get(w).some(c => c && Math.abs(c[0] - at.x) < .02 && Math.abs(c[2] - at.z) < .02); } rows.push('stands and looks at the place: ' + stood); await wait(700); calls.get(w).length = 0; const p0 = w.root.position.clone(); clear = null; await wait(900); rows.push('walked on ' + w.root.position.distanceTo(p0).toFixed(2) + ' m; told to look: ' + JSON.stringify(calls.get(w).slice(0, 6))); return rows; });
    g.log('RESULT walker', r); await shut();
  }
} } catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(() => {}); back(); }
process.exit(process.exitCode ?? 0);
