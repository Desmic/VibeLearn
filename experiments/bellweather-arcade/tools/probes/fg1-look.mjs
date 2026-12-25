// Task FG1: figures in the light, looked at. Looking only: never a number of speed from it.
//   VL_LOOK=1 node tools/probes/fg1-look.mjs 844x390|1920x1080        High, then one window each of Medium and Low, under one hold
// The clock is held; both suns (LT1's plan and the place's own) and every switch are looked at in one build. rows.json is what fg1-sheet.py lays out.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const [size = '844x390'] = process.argv.slice(2), S = 'E:/Projects/VibeLearn/_scratch_review/fg1', root = process.env.VL_ROOT || S + '/game-a/out', out = `${S}/look/${size}`;
process.env.TMP = process.env.TEMP = S + '/tmp'; mkdirSync(out, { recursive: true });
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
const SUNS = [['new', null], ['today', '']]; let bad = 0; const rows = [];
const back = await takeLock('fg1');
const pic = async (g, n, label) => { const f = `${g.out}/${n}.jpg`; await g.page.screenshot({ path: f, quality: 90, type: 'jpeg' }); return [f, label ?? n]; };
const row = (sheet, cells) => { rows.push({ sheet, cells }); writeFileSync(out + '/rows.json', JSON.stringify(rows)); };
// VL_ROOT=<build>/out: another build (the joined one). VL_PARTS=faces,gate: only these parts of the High window (Medium and Low only if `tiers` is named)
const PARTS = process.env.VL_PARTS?.split(',');
async function part(g, name, f) { if (PARTS && !PARTS.includes(name)) return; try { await f(); g.log('DONE', name); } catch (e) { bad++; g.log('PART FAILED', name, String(e).slice(0, 400)); } }
async function run(name, query, play) {
  let g; try {
    g = await openGame({ root, out: `${out}/${name}`, size, query: { film: 0, zip: 'v5', ...query }, trace: false, prep: async page => { page.on('console', m => { if (m.type() !== 'error' && /INVALID|GL_|live-shadow|light plan|shader/i.test(m.text())) console.log('CONSOLE', m.text().slice(0, 300)); }); } });
    await g.page.addStyleTag({ content: HIDE });
    for (let i = 0, same = 0, last = ''; i < 60 && same < 4; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; return [r.info.memory.textures, r.info.programs.length].join(); }); same = s === last ? same + 1 : 0; last = s; await g.wait(1500); }
    await g.ev(() => {
      const A = window.__arcade, D = window.__vlDebug, T = D.THREE, F = window.__vlFigureLight;
      const fresh = () => { D.renderer.shadowMap.needsUpdate = true; A.draw(); A.draw(); };
      const persons = () => { const L = []; D.scene.traverse(o => { if (!o.userData?.person?.head) return; for (let q = o; q; q = q.parent) if (!q.visible) return; L.push(o); }); return L; };
      const sunDir = () => window.__vlMood.state.sunDir.clone().normalize();
      // what throws a shadow and is no person: for asking where shade comes from
      const solids = () => { const L = []; D.scene.traverseVisible(o => { if (!o.isMesh || !o.castShadow || o.isSkinnedMesh) return; for (let q = o; q; q = q.parent) if (q.userData?.person || q === D.zipRig?.root) return; L.push(o); }); return L; };
      const hit = (from, dir, far, list) => { const R = new T.Raycaster(from, dir, .03, far); R.layers.enableAll(); let best = null; for (const o of list) { try { const h = R.intersectObject(o, false)[0]; if (h && (!best || h.distance < best.distance)) best = h; } catch { /* a shape made on the card */ } } return best; };
      // the way somebody's chest faces: up x (their left shoulder to their right)
      const front = o => { const b = o.userData.person.bones, l = b.UpperArmL.getWorldPosition(new T.Vector3()), r = b.UpperArmR.getWorldPosition(new T.Vector3()).sub(l).setY(0).normalize(); return new T.Vector3(0, 1, 0).cross(r).normalize(); };
      // a lens `d` m from p with nothing standing between, tried from the wished direction outward. Whoever it is on is marked as the shot's subject: the game thins out anybody near a lens (the face sheet of 24 December showed nobody)
      const lens = (p, dir, d, who, up = .05) => { const list = solids(); for (const a of [.25, -.25, .5, -.5, .8, -.8, 1.1, -1.1, 0]) { const v = dir.clone().applyAxisAngle(new T.Vector3(0, 1, 0), a).setY(up).normalize(); if (hit(p, v, d + .3, list)) continue; for (const o of persons()) o.userData.shotSubject = o === who; A.frame(p.clone().addScaledVector(v, d).toArray(), p.toArray()); return +a.toFixed(2); } return null; };
      window.__fg = { front, lens, fresh, persons, sunDir, solids, hit,
        // the plan's own hour is given a long time at once, so the light has come in and the sun has turned; the game's clock does not move for it
        sun(id) { const z = A.snapshot().position; window.__vlLight.hold(id); window.__vlMood.tick(A.snapshot().elapsed + 9999, new T.Vector3(...z), D.camera); A.simulate(.05); if (window.__vlLight.moving) console.warn('light plan: still moving'); fresh(); return sunDir().toArray().map(n => +n.toFixed(2)); },
        at(him, lens, secs = .6) { A.frame(null); A.pose(him[0], him[1], him[2] ?? 0, .2, 3.4, him[2] ?? 0); A.simulate(secs); if (lens) A.frame(lens[0], lens[1]); fresh(); },
        set(o) { if (o.stand !== undefined) F.stand.value = o.stand; if (o.hold !== undefined) F.hold.value = o.hold; if (o.apart !== undefined && F.apart) F.apart.value = o.apart; if (o.live !== undefined && F.live) F.live.on = o.live; A.draw(); A.draw(); return D.renderer.getContext().getError(); } };
      A.hold(true); });
    await play(g);
  } catch (e) { bad++; console.error(name, String(e).slice(0, 600)); } finally { if (g) await g.close().catch(() => {}); }
}
const sun = (g, id) => g.ev(id => window.__fg.sun(id), id), at = (g, him, lens = null, secs) => g.ev(([h, l, s]) => window.__fg.at(h, l, s), [him, lens, secs]), set = async (g, o) => { const e = await g.ev(o => window.__fg.set(o), o); if (e) { bad++; g.log('GL ERROR', e, o); } };
const ON = { stand: 1, hold: 1, apart: 1, live: true }, WAS = { stand: 0, hold: 0, apart: 0, live: false };

await run('high', { quality: 'high' }, async g => {
  g.log('switches', await g.ev(() => ({ live: !!window.__vlFigureLight.live, light: !!window.__vlLight, stats: window.__vlFigureLight.live?.stats })));
  // ── faces with the sun behind them, first ──
  await part(g, 'faces', async () => {
    await at(g, [-1.2, 5.6]); await sun(g, null);
    const L = await g.ev(() => { const F = window.__fg, T = window.__vlDebug.THREE, s = F.sunDir(), had = new Set(), out = []; for (const o of F.persons()) { const who = o.userData.person.who ?? o.name; if (had.has(who)) continue; const f = F.front(o); out.push({ id: o.id, who, against: +(-f.dot(s)).toFixed(2) }); had.add(who); } return out.sort((a, b) => b.against - a.against); });
    g.log('faces, how far they are turned from the new sun (1: wholly)', L);
    for (const p of L.slice(0, 6)) { const cells = [];
      for (const [name, id] of SUNS) { await sun(g, id); await g.ev(id => { const D = window.__vlDebug, T = D.THREE, o = D.scene.getObjectById(id), h = o.userData.person.head.getWorldPosition(new T.Vector3()); h.y += .06; const a = window.__fg.lens(h, window.__fg.front(o), 1.25, o); window.__fg.fresh(); return a; }, p.id).then(a => { if (a === null) g.log('NO CLEAR LENS on', p.who, name); });
        for (const [l, o] of [['as before', WAS], ['shade alone', { ...ON, hold: 0, apart: 0 }], ['held, set apart', ON], ['both twice', { ...ON, hold: 2, apart: 2 }]]) { await set(g, o); cells.push(await pic(g, `face-${p.who}-${name}-${l.replace(/\W+/g, '-')}`, `${p.who}, ${name} sun: ${l}`)); } }
      row('faces', cells.slice(0, 4)); row('faces', cells.slice(4)); }
    await set(g, ON); });
  // ── the hand-over, both suns, before and after ──
  await part(g, 'first', async () => { for (const [name, id] of SUNS) { await at(g, [-1.2, 5.6]); await sun(g, id); const c = []; for (const [l, o] of [['as before', WAS], ['now', ON]]) { await set(g, o); c.push(await pic(g, `first-${name}-${l.slice(0, 3)}`, `hand-over, ${name} sun: ${l}`)); } row('court', c); } });
  // ── the standing people from nearer: nobody darkened by their own old shadow ──
  await part(g, 'group', async () => { for (const [name, id] of SUNS) { await at(g, [-1.2, 5.6], [[1.2, 1.7, 6.2], [2.6, 1.1, 0]]); await sun(g, id); const c = []; for (const [l, o] of [['as before', WAS], ['off: no edge', { ...ON, apart: 0 }], ['now', ON], ['two: edge twice', { ...ON, apart: 2 }]]) { await set(g, o); c.push(await pic(g, `group-${name}-${l.slice(0, 3)}`, `people, ${name} sun: ${l}`)); } row('court', c); } });
  // ── through the gate ──
  await part(g, 'gate', async () => { for (const [name, id] of SUNS) { await sun(g, id); const c = [], b = []; for (const z of [-2, -3.6, -5.2, -6.8, -8.4, -10]) { await at(g, [1.75, z], [[4.1, 1.5, z + 1.6], [1.75, .85, z]], .3); await set(g, WAS); b.push(await pic(g, `gate-${name}-${-z}-was`, `gate, ${name} sun: z ${z}: as before`)); await set(g, ON); c.push(await pic(g, `gate-${name}-${-z}`, `gate, ${name} sun: z ${z}: now`)); } for (const k of [0, 3]) { row('gate', b.slice(k, k + 3)); row('gate', c.slice(k, k + 3)); } } });
  // ── under the tree's painted leaf shade ──
  await part(g, 'tree', async () => { for (const [name, id, p] of [['new', null, [-.4, 9.6]], ['today', '', [1.7, 3.2]]]) { await at(g, p, [[p[0] + 2.2, 1.5, p[1] + 2.2], [p[0], .85, p[1]]]); await sun(g, id); const c = []; for (const [l, o] of [['as before', WAS], ['now', ON]]) { await set(g, o); c.push(await pic(g, `tree-${name}-${l.slice(0, 3)}`, `leaf shade, ${name} sun: ${l}`)); } row('court', c); } });
  // ── his own shadow: standing, walking, an arm raised, up something that stands ──
  await part(g, 'shadow', async () => { for (const [name, id] of SUNS) { await sun(g, id); const c = [], from = p => g.ev(p => { const s = window.__fg.sunDir(), l = Math.hypot(s.x, s.z), x = -s.x / l, z = -s.z / l; window.__arcade.frame([p[0] + x * 1.6 - z * 3.1, 2.3, p[1] + z * 1.6 + x * 3.1], [p[0] + x * .9, .5, p[1] + z * .9]); }, p);
      await at(g, [-1.2, 5.6]); await from([-1.2, 5.6]); await set(g, { ...ON, live: false }); c.push(await pic(g, `shadow-${name}-spot`, `${name} sun: the soft spot alone`)); await set(g, ON); c.push(await pic(g, `shadow-${name}-stand`, `${name} sun: standing`));
      await g.ev(() => { window.__vlDebug.zipRig.wave(); for (let i = 0; i < 14; i++) window.__arcade.simulate(.05); window.__arcade.draw(); }); c.push(await pic(g, `shadow-${name}-arm`, `${name} sun: his arm raised`)); row('shadow', c);
      const w = []; await at(g, [-1.2, 5.6]); await g.page.keyboard.down('w'); for (let i = 0; i < 3; i++) { await g.ev(() => { for (let k = 0; k < 5; k++) window.__arcade.simulate(.05); }); const p = await g.at(); await from([p[0], p[2]]); await set(g, ON); w.push(await pic(g, `shadow-${name}-walk${i}`, `${name} sun: walking ${i + 1}`)); await g.ev(() => window.__arcade.frame(null)); } await g.page.keyboard.up('w'); row('shadow', w);
      // where his shadow would climb something: the nearest walkable place behind which, away from the sun, something stands
      const up = await g.ev(() => { const F = window.__fg, T = window.__vlDebug.THREE, W = window.__arcade.walkable, s = F.sunDir().negate(), list = F.solids(), found = []; for (let x = -7; x <= 7; x += 1) for (let z = -5; z <= 11; z += 1) { if (!W(x, z)) continue; const h = F.hit(new T.Vector3(x, 1.15, z), s, 3, list); if (!h || h.point.y < .35 || !h.face) continue; const n = h.face.normal.clone().transformDirection(h.object.matrixWorld); if (Math.abs(n.y) > .5) continue; found.push([x, z, +h.point.y.toFixed(2), h.object.name || h.object.parent?.name, h.point.toArray()]); } return found.sort((a, b) => b[2] - a[2]).slice(0, 40); });
      g.log('places where his shadow climbs', name, up.length, up.slice(0, 5)); if (up.length) { const [x, z, , , q] = up[0]; await at(g, [x, z]); await g.ev(([x, z, q]) => { const s = window.__fg.sunDir(), l = Math.hypot(s.x, s.z), ax = s.x / l, az = s.z / l; window.__arcade.frame([x + ax * 1.7 - az * 2.4, 1.9, z + az * 1.7 + ax * 2.4], q); }, [x, z, q]); const r = []; for (const [l, o] of [['spot alone', { ...ON, live: false }], ['his shadow', ON]]) { await set(g, o); r.push(await pic(g, `climb-${name}-${l.slice(0, 4)}`, `up something standing, ${name} sun: ${l}`)); } row('shadow', r); } } });
  // ── shade thrown from nearer than 1 m: ours beside the truth (that person taken out of the kept map and read at .1 m) ──
  await part(g, 'near shade', async () => { for (const [name, id] of SUNS) { await at(g, [-1.2, 5.6]); await sun(g, id);
      const near = await g.ev(() => { const F = window.__fg, T = window.__vlDebug.THREE, s = F.sunDir(), list = F.solids(), out = []; for (const o of F.persons()) { const p = o.getWorldPosition(new T.Vector3()), d = [.3, .7, 1.1, 1.5].map(y => F.hit(p.clone().setY(p.y + y), s, 30, list)?.distance ?? null); out.push({ id: o.id, who: o.userData.person.who ?? o.name, at: [+p.x.toFixed(1), +p.z.toFixed(1)], d: d.map(v => v === null ? null : +v.toFixed(2)), lost: d.filter(v => v !== null && v < 1).length }); } return out.sort((a, b) => b.lost - a.lost); });
      g.log('shade from nearer than 1 m,', name, 'sun:', near.filter(p => p.lost).length, 'of', near.length, 'people', near.filter(p => p.lost)); let p = near[0], staged = false; if (!p) continue;
      if (!p.lost) { const spot = await g.ev(() => { const F = window.__fg, T = window.__vlDebug.THREE, W = window.__arcade.walkable, s = F.sunDir(), list = F.solids(); let best = null; for (let x = -7; x <= 7; x += .8) for (let z = -9; z <= 11; z += .8) { if (!W(x, z)) continue; const d = [.4, .9, 1.4].map(y => F.hit(new T.Vector3(x, y + .13, z), s, 3, list)?.distance ?? 9), n = d.filter(v => v > .25 && v < .95).length; if (!best || n > best[2]) best = [x, z, n, d]; } return best; }); g.log('nobody stands so; a place for one', spot); if (!spot?.[2]) continue; staged = true; await g.ev(([id, x, z]) => { const o = window.__vlDebug.scene.getObjectById(id); o.position.x = x; o.position.z = z; o.updateMatrixWorld(true); }, [p.id, spot[0], spot[1]]); p.at = spot.slice(0, 2); }
      const c = []; await g.ev(p => { const D = window.__vlDebug, T = D.THREE, away = window.__fg.sunDir().negate().setY(0).normalize(); const a = window.__fg.lens(new T.Vector3(p.at[0], 1.1, p.at[1]), away, 2.3, D.scene.getObjectById(p.id), .25); window.__fg.fresh(); return a; }, p).then(a => { if (a === null) g.log('NO CLEAR LENS on', p.who, name); }); await set(g, ON);
      const what = `${p.who}${staged ? ' (put there by the probe)' : ''}, ${name} sun`; c.push(await pic(g, `near-${name}-ours`, what + ': ours'));
      await g.ev(id => { const o = window.__vlDebug.scene.getObjectById(id); window.__fgCast = []; o.traverse(m => { if (m.isMesh) { window.__fgCast.push([m, m.castShadow]); m.castShadow = false; } }); window.__vlFigureLight.set(o, { own: .1 }); window.__fg.fresh(); }, p.id); c.push(await pic(g, `near-${name}-true`, what + ': the true shade'));
      await g.ev(id => { for (const [m, k] of window.__fgCast) m.castShadow = k; window.__vlFigureLight.set(window.__vlDebug.scene.getObjectById(id), { own: 1 }); window.__fg.fresh(); }, p.id); row('near', c); } });
  // ── the kept map drawn anew under him, then the graphics taken away and given back ──
  await part(g, 'redraw', async () => { await at(g, [-1.2, 5.6], [[-4.2, 2.6, 8.4], [-.8, .6, 6.2]]); await sun(g, null); await set(g, ON); const c = [await pic(g, 'redraw-0', 'before the map is drawn anew')]; await g.ev(() => { window.__vlDebug.renderer.shadowMap.needsUpdate = true; window.__arcade.draw(); }); c.push(await pic(g, 'redraw-1', 'the frame it is drawn anew')); await g.ev(() => window.__arcade.draw()); c.push(await pic(g, 'redraw-2', 'the frame after')); row('redraw', c); g.log('live shadow', await g.ev(() => window.__vlFigureLight.live.stats)); });
  await part(g, 'loss', async () => { await g.ev(() => { const gl = window.__vlDebug.renderer.getContext(); (window.__lose = gl.getExtension('WEBGL_lose_context')).loseContext(); }); await g.wait(1200); await g.ev(() => window.__lose.restoreContext()); for (let i = 0; i < 200 && !(await g.ev(() => document.getElementById('loading').hidden)); i++) await g.wait(300); await g.wait(3000); await g.ev(() => { window.__arcade.draw(); window.__arcade.draw(); }); const c = [await pic(g, 'loss-after', 'after the graphics were lost and came back')]; await set(g, { ...ON, live: false }); c.push(await pic(g, 'loss-after-off', 'the same, his live shadow off')); await set(g, ON); await sun(g, null); c.push(await pic(g, 'loss-after-anew', 'the light laid and the map drawn anew')); row('redraw', c); });
});
for (const t of PARTS && !PARTS.includes('tiers') ? [] : ['medium', 'low']) await run(t, { quality: t }, async g => { const c = []; await at(g, [-1.2, 5.6]); await sun(g, null); for (const [l, o] of [['as before', WAS], ['now', ON]]) { await set(g, o); c.push(await pic(g, `first-${l.slice(0, 3)}`, `${t}, new sun: ${l}`)); } await at(g, [1.75, -5.2], [[4.1, 1.5, -3.6], [1.75, .85, -5.2]], .3); c.push(await pic(g, 'gate', `${t}: in the gate`)); row('tiers', c); });
back(); console.log(`FG1 LOOK ENDED ${size}: ${bad ? bad + ' parts or checks failed' : 'nothing failed'}`); process.exit(bad ? 1 : 0);
