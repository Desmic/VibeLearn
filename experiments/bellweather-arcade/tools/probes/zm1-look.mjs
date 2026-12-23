// Task ZM1 (from zn1-look.mjs): Zip as a player sees him: the play camera, at a talk, close; in the court's sun, the dark passage, the pool. A look run:
//   VL_LOOK=1 node tools/probes/zm1-look.mjs <build>/out <out dir> 844x390 court,dark,pool,feel,move,make,form,face,acts
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'court,dark,pool'] = process.argv.slice(2), DO = todo.split(',');
const extra = Object.fromEntries((process.env.ZM1_QUERY ?? '').split('&').filter(Boolean).map(s => s.split('=')));
const back = await takeLock('zm1');
async function run(names, query, play, prep) {
  if (!names.some(n => DO.includes(n))) return; let g;
  try { g = await openGame({ root, out: `${out}/${names[0]}`, size, query: { ...query, ...extra }, ...(prep ? { prep } : {}) }); await play(g); }
  catch (e) { console.error(names, e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); }
}
const shut = async g => { if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.wait(300); };
const hide = g => g.page.addStyleTag({ content: '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}' });
/** the clock held; he stands at x,z facing `face` (rad); then the lens put `dist` from him, `ang` round from his front, looking at height `h` */
const stand = (g, x, z, face, secs = 1.2) => g.ev(([x, z, f, s]) => { const A = window.__arcade; A.hold(true); A.frame(null); A.pose(x, z, f, .2, 3.4, f); window.__vlZipV3?.settleTurn(); A.simulate(s); }, [x, z, face, secs]);
// (round from the way his chest faces; the near fade, which dithers him from 1.45 m, taken off for the picture)
const lens = (g, dist, ang, h, up = .1, side = 0) => g.ev(([d, a, h, up, side]) => { const A = window.__arcade, s = A.snapshot(), p = s.position, r = window.__vlDebug.zipRig, ch = r.bones.Chest, f = ch.localToWorld(ch.position.clone().set(0, 0, -1)).sub(ch.getWorldPosition(ch.position.clone())); if (Math.hypot(f.x, f.z) < .75) { const o = r.root.getWorldPosition(f.clone()); r.root.localToWorld(f.set(0, 0, -1)).sub(o); } const y = Math.atan2(f.x, f.z) + a, sx = Math.cos(y) * side, sz = -Math.sin(y) * side; A.frame([p[0] + Math.sin(y) * d + sx, p[1] + h + up, p[2] + Math.cos(y) * d + sz], [p[0] + sx, p[1] + h, p[2] + sz]); r.root.traverse(o => { const m = o.material; if (m && m.alphaHash) m.opacity = 1; }); A.draw(); }, [dist, ang, h, up, side]);
/** the lens before his face, by the head's own bone; `ang` round from his nose */
const faceLens = (g, dist, ang = 0) => g.ev(([d, a]) => { const h = window.__vlDebug.zipRig.bones.Head, V = h.position, c = h.localToWorld(V.clone().set(0, .07, -.03)), n = h.localToWorld(V.clone().set(0, .07, -1.03)).sub(c); n.y *= .4; n.normalize(); const y = Math.atan2(n.x, n.z) + a, p = [c.x + Math.sin(y) * d, c.y + n.y * d + .01, c.z + Math.cos(y) * d]; window.__arcade.frame(p, [c.x, c.y, c.z]); window.__vlDebug.zipRig.root.traverse(o => { const m = o.material; if (m && m.alphaHash) m.opacity = 1; }); window.__arcade.draw(); }, [dist, ang]);
const sim = (g, s) => g.ev(s => { window.__arcade.simulate(s); }, s);
const pic = async (g, name) => { await g.wait(60); await g.page.screenshot({ path: `${g.out}/${name}.png` }); };
const four = async (g, tag, face0 = 0) => {
  await g.ev(() => window.__arcade.frame(null)); await sim(g, .1); await pic(g, tag + '-play');
  await lens(g, 5.2, .35 + face0, .95, .5); await pic(g, tag + '-far');
  await lens(g, 2.3, .4 + face0, 1.1, .15); await pic(g, tag + '-talk');
  await lens(g, 1.15, .3 + face0, 1.25, .05); await pic(g, tag + '-close');
  await lens(g, .62, .75 + face0, 1.12, .12); await pic(g, tag + '-skin');
};
const folk = g => g.ev(() => { const L = []; window.__vlDebug.scene.traverse(o => { if (!o.userData.person || !o.visible) return; const p = o.getWorldPosition(o.position.clone()); L.push([o.name || '?', +p.x.toFixed(1), +p.y.toFixed(1), +p.z.toFixed(1), +o.rotation.y.toFixed(2)]); }); return L; });
const FEEL = ['calm', 'joy', 'curiosity', 'fear', 'sorrow', 'courage', 'surprise', 'doubt'];
const R0 = { open: 0, wide: 0, round: 0, closed: 0, teeth: 0 }, MOUTHS = { ah: { ...R0, open: 1 }, ee: { ...R0, open: .3, wide: 1 }, oo: { ...R0, open: .3, round: 1 }, mm: { ...R0, closed: 1 }, ff: { ...R0, teeth: 1 } };
try {
  await run(['court', 'feel', 'move', 'make', 'form', 'face', 'acts', 'rows', 'gate', 'pair', 'still', 'walk', 'near', 'first', 'quiet', 'surf', 'idle', 'hair', 'beside', 'skin'], { film: 0 }, async g => {
    await g.wait(5000); await shut(g); await hide(g); g.log('folk', await folk(g)); const at = await g.at(); g.log('stands', at);
    const F = +(process.env.ZM1_FACE ?? 2.4);
    if (DO.includes('court')) {
      await stand(g, at[0], at[2], F); await four(g, 'court');
      const mira = (await folk(g)).find(p => /mira/i.test(p[0])) ?? (await folk(g))[0]; g.log('beside', mira);
      if (mira) { const f = mira[4], rx = Math.cos(f), rz = -Math.sin(f); await stand(g, mira[1] + rx * .95, mira[3] + rz * .95, f); await lens(g, 2.7, .15, 1.0, .25, -.45); await pic(g, 'court-mira'); await lens(g, 5.5, .15, 1.0, .6, -.45); await pic(g, 'court-mira-far'); }
    }
    if (DO.includes('feel')) for (const f of [...FEEL, 'mute', 'back']) {
      await stand(g, at[0], at[2], F, .3);
      await g.ev(f => { const z = window.__vlZipV3; z.act(null); z.express(null); if (f === 'mute') { window.__vlPlay?.lose?.(); z.voice(true); z.feel('sorrow', .5); } else if (f === 'back') { window.__vlPlay?.regain?.(); z.voice(false); z.feel('joy', .5); } else z.feel(f, .5); }, f); await sim(g, f === 'back' ? .9 : 1.6);
      await g.ev(() => window.__arcade.frame(null)); await sim(g, .05); await pic(g, `feel-${f}-play`); await lens(g, 4.6, .3, .95, .3); await pic(g, `feel-${f}-far`); await lens(g, 1.5, .3, 1.2, .05); await pic(g, `feel-${f}-close`);
      await g.ev(() => { window.__vlZipV3.voice(false); window.__vlZipV3.feel('calm', .2); });
    }
    if (DO.includes('face')) {   // from the front, near; a blink caught on its way down, shut and up; then his mouth's shapes
      await stand(g, at[0], at[2], F, 2); const near = async n => { await faceLens(g, .62); await pic(g, 'face-' + n); };
      await near('front'); await faceLens(g, .62, .7); await pic(g, 'face-three'); await faceLens(g, .8, 2.7); await pic(g, 'face-back');
      const head = () => { let m = null; window.__vlDebug.zipRig.root.traverse(o => { if (o.name === 'ZipHead') m = o; }); return m; };
      await g.ev(`window.__zm1Blink = lo => { const m = (${head})(), i = m.morphTargetDictionary.blink; for (let k = 0; k < 600; k++) { window.__arcade.simulate(1 / 60); const v = m.morphTargetInfluences[i]; if (v > lo) return v; } return -1; }`);
      g.log('blink half', await g.ev(() => window.__zm1Blink(.3))); await near('blink-half'); g.log('blink shut', await g.ev(() => window.__zm1Blink(.95))); await near('blink-shut'); await sim(g, .8);
      for (const [n, w] of Object.entries(MOUTHS)) { await g.ev(w => { const z = window.__vlZipV3; window.__zm1Mouth ??= z.mouth; z.mouth = () => {}; window.__zm1Mouth(w); }, w); await sim(g, .25); await near('say-' + n); } await g.ev(() => { window.__zm1Mouth(null); window.__vlZipV3.mouth = window.__zm1Mouth; });
      for (const f of FEEL) { await g.ev(f => { window.__vlZipV3.feel(f, .3); }, f); await sim(g, 1.6); await near('feel-' + f); } await g.ev(() => { window.__vlZipV3.feel('calm', .2); }); await sim(g, 1);
    }
    if (DO.includes('rows')) {   // the code read's rows: a second gather or scatter settles the first; his shadow flags come back as they were; the ring's colour moves after a close lens; a wave fades with reduced motion
      await stand(g, at[0], at[2], F, 1);
      g.log('CR3b-07/08', JSON.stringify(await g.ev(async () => { const z = window.__vlZipV3, A = window.__arcade, r = window.__vlDebug.zipRig.root, flags = () => { const L = []; r.traverse(o => { if (o.isMesh) L.push(+o.castShadow); }); return L.join(''); };
        const before = flags(), got = []; z.scatter(1).then(() => got.push('scatter1')); A.simulate(.4); const mid = z.body.state().form; z.gather(1).then(() => got.push('gather1')); await 0; await 0; const from = z.body.state().form; A.simulate(.3); z.scatter(.5).then(() => got.push('scatter2')); A.simulate(.8); z.gather(.8).then(() => got.push('gather2')); A.simulate(1.2); await 0; await 0;
        return { got, mid, from, form: z.body.state().form, before, after: flags(), same: before === flags() }; })));
      await lens(g, .8, .3, 1.3); await lens(g, 3, .3, 1.1); g.log('CR3b-10', JSON.stringify(await g.ev(() => { let m = null; window.__vlDebug.zipRig.root.traverse(o => { if (o.name === 'ZipRing') m = o; }); const a = m.material.color.getHexString(), L = [a]; window.__vlZipV3.voice(true); window.__arcade.simulate(1.5); L.push(m.material.color.getHexString()); window.__vlZipV3.voice(false); window.__arcade.simulate(1.5); L.push(m.material.color.getHexString()); return { clone: m.material.alphaHash, L }; })));
      g.log('CR3b-03', JSON.stringify(await g.ev(() => { const b = window.__vlZipV3.body, W = () => Math.max(...b.skin.uniforms.cWave.value.map(w => w.z)); b.skin.wave(window.__vlDebug.scene.fog?.color ?? { r: 1, g: 1, b: 1 }, { k: 1 }); b.skin.update(.05, true); const a = W(); for (let i = 0; i < 60; i++) b.skin.update(.05, true); return [a, W()]; })));
    }
    if (DO.includes('acts')) {   // his own clips: standing, a word coming true, a big one and after, his arrival
      const run = async (tag, k, s, d = 3.1, h = .95) => { for (let i = 0; i < k; i++) { await sim(g, s); await lens(g, d, .5, h, .3); await pic(g, `acts-${tag}-${String(i).padStart(2, '0')}`); } };
      const make = big => g.ev(big => { const z = window.__vlZipV3, r = window.__vlDebug.zipRig.root, p = r.position.clone().set(.6, 1.5, -2.6); r.localToWorld(p); z.making(p, big); }, big);
      await stand(g, at[0], at[2], F, 2); await run('idle', 6, .5); await make(false); await run('cast', 12, .2); await sim(g, 2); await make(true); await run('big', 16, .35); await sim(g, 3);
      await g.ev(() => { window.__vlZipV3.scatter(.6); }); await sim(g, 1.2); await g.ev(() => { window.__vlZipV3.gather(2.4); }); await run('land', 16, .3);
      await sim(g, 1); await g.ev(() => { window.__vlZipV3.act('V5Landing', { blend: .01, speed: .001 }); }); await sim(g, .3); for (let i = 0; i < 6; i++) { await lens(g, 2.6, -1.2 + i * .8, .6, .3); await pic(g, 'acts-crouch-' + i); } await g.ev(() => window.__vlZipV3.act(null));
    }
    if (DO.includes('gate')) {   // his answer at the Gate as it is felt: the joy, the ring's pulse and a wave together, near and wide (G06)
      await stand(g, at[0], at[2], F, 1.5); await g.ev(() => { const z = window.__vlZipV3; z.feel('joy', .5); window.__vlDebug.zipRig.pulse?.(); z.body.skin.wave({ r: 1, g: .85, b: .5 }, { speed: 1.4, width: .16, k: 1.4 }); });
      for (let i = 0; i < 4; i++) { await sim(g, .3); await lens(g, 2.1, .2, 1.2, .1); await pic(g, 'gate-' + i); }
    }
    if (DO.includes('form')) {   // apart and together again; and the words coming home; and the Warden near
      await stand(g, at[0], at[2], F); let n = 0; const go = async (tag, k, s) => { for (let i = 0; i < k; i++) { await sim(g, s); await lens(g, 2.9, .3, 1.15, .25); await pic(g, `form-${tag}-${String(n++).padStart(2, '0')}`); } };
      await g.ev(() => { window.__vlZipV3.scatter(2.4); }); await go('scatter', 7, .4); await g.ev(() => { window.__vlZipV3.gather(3); }); await go('gather', 10, .35);
      g.log('things', await g.ev(() => window.__vlPlay.things));
      await g.ev(() => { window.__vlPlay.lose(); window.__vlZipV3.voice(true); }); await go('grey', 3, .5);
      await g.ev(() => { const s = window.__vlZipV3.body.senses; Object.defineProperty(s, 'words', { value: .4, configurable: true }); }); await go('words', 3, .5);
      await g.ev(() => { window.__vlPlay.regain(); window.__vlZipV3.voice(false); }); await go('home', 4, .5);
      const w = await g.ev(() => { const S = window.__vlDebug.scene, p = window.__arcade.snapshot().position, o = new S.constructor(); o.name = 'warden-court'; o.userData.zn1 = 1; o.position.set(p[0] + 5, p[1], p[2] + 2); S.add(o); return true; }); g.log('warden', w);
      if (w) { await sim(g, 7); await go('warden', 3, 1); g.log('body', await g.ev(() => window.__vlZipV3.body.state())); await g.ev(() => { window.__vlDebug.scene.children.filter(o => o.userData.zn1).forEach(o => { o.visible = false; }); }); }
    }
    if (DO.includes('first')) {   // the first thing he ever makes: his hand to it, then the jump (R2)
      await stand(g, at[0], at[2], F); await g.ev(() => window.__arcade.hold(false)); await shut(g); await g.say('kite'); const L = [], t0 = Date.now(); let was = ''; for (let i = 0; Date.now() - t0 < 9000; i++) { const a = await g.ev(() => window.__vlZipV3.state().acting ?? '-'); if (a !== was) { L.push([Date.now() - t0, a]); was = a; } if (i % 6 === 0) await pic(g, 'first-' + String(i / 6).padStart(2, '0')); await g.wait(60); } g.log('first making, his clips (ms, name)', JSON.stringify(L));
      await g.wait(3500); await g.ev(() => window.__vlZipV3.act(null)); await g.wait(1200);
    }
    if (DO.includes('pair')) {   // one camera for both bodies, set from where he stands, not from his bones; everybody else out of the picture
      await stand(g, at[0], at[2], F, 2); await g.ev(() => { window.__vlDebug.scene.traverse(o => { if (o.userData.person) { let p = o, zip = false; while (p) { if (p === window.__vlDebug.zipRig.root) zip = true; p = p.parent; } if (!zip && o.visible) { o.visible = false; (window.__zm1Hid ??= []).push(o); } } }); });
      for (const [n, d, a, h, up] of [['talk', 2.3, .35, 1.05, .15], ['close', 1.0, .3, 1.36, .03], ['whole', 3.6, .3, .85, .2], ['back', 3.2, 2.7, .95, .35], ['legs', 1.6, .3, .3, .25], ['hand', .6, .9, .82, .1], ['side', 1.1, 1.35, .95, .05]]) { await g.ev(([x, z, y, d, h, up]) => { const A = window.__arcade, p = A.snapshot().position; y += Math.PI; A.frame([p[0] + Math.sin(y) * d, p[1] + h + up, p[2] + Math.cos(y) * d], [p[0], p[1] + h, p[2]]); window.__vlDebug.zipRig.root.traverse(o => { const m = o.material; if (m && m.alphaHash) m.opacity = 1; }); A.draw(); }, [at[0], at[2], F + a, d, h, up]); await pic(g, 'pair-' + n); }
      let t = 0; await g.ev(() => { window.__zm1T = {}; window.__vlDebug.zipRig.root.traverse(o => { if (o.isMesh) window.__zm1T[o.name || '?'] = (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; }); }); await g.ev(() => { for (const o of window.__zm1Hid ?? []) o.visible = true; window.__zm1Hid = []; }); g.log('triangles', JSON.stringify(await g.ev(() => window.__zm1T))); g.log('shoulders at rest: top of him at x, his half width at y, neck radius', JSON.stringify(await g.ev(() => { const P = window.__vlDebug.zipRig.root.children.find(o => o.name === 'ZipBody').geometry.attributes.position, top = {}, wide = {}, neck = {}; for (let i = 0; i < P.count; i++) { const x = Math.abs(P.getX(i)), y = P.getY(i), z = P.getZ(i); for (const k of [.05, .08, .11, .14, .17, .19]) if (Math.abs(x - k) < .006) top[k] = +Math.max(top[k] ?? 0, y).toFixed(3); for (const k of [1.16, 1.2, 1.24, 1.26]) if (Math.abs(y - k) < .006) wide[k] = +Math.max(wide[k] ?? 0, x).toFixed(3); for (const k of [1.26, 1.28, 1.3]) if (Math.abs(y - k) < .005 && x < .08) (neck[k] ??= []).push(Math.hypot(x, z)); } for (const k in neck) { const L = neck[k].sort((a, b) => a - b); neck[k] = [L[L.length >> 1], L[L.length - 1]].map(v => +v.toFixed(3)); } return { top, wide, neck }; })));
    }
    if (DO.includes('near')) {   // beside another person, within 1.5 m, on each side (R5, R7)
      const p = (await folk(g)).find(p => /mira/i.test(p[0])) ?? (await folk(g))[0], f = p[4], rx = Math.cos(f), rz = -Math.sin(f); for (const s of [1, -1]) { await stand(g, p[1] + rx * .9 * s, p[3] + rz * .9 * s, f, 2.5); await lens(g, 1.7, .1, 1.25, .1, -.3 * s); await pic(g, 'near-' + (s > 0 ? 'r' : 'l')); }
    }
    if (DO.includes('still')) {   // reduced motion: a clip stands in the frame that means it, a clip acted once is over (HA1-R4)
      await stand(g, at[0], at[2], F, 1); g.log('HA1-R4', JSON.stringify(await g.ev(() => { const R = document.getElementById('reduced'); if (!R.checked) R.click(); const z = window.__vlZipV3, A = window.__arcade, h = window.__vlDebug.zipRig.bones.Hips, L = [], s = n => { A.simulate(.05); L.push([n, z.state().acting ?? null, +h.position.y.toFixed(3)]); }; s('stands'); z.act('KneelIdle', { loop: true, still: 0 }); s('kneel, 1 frame on'); A.simulate(1); s('kneel, 1 s on'); z.act('KneelUp', { still: 1 }); s('up, 1 frame on'); A.simulate(.3); s('up, .3 s on'); L.push(['reduced', R.checked]); R.click(); return L; })));
    }
    if (DO.includes('quiet')) for (const red of [false, true]) {   // the voice taken, with motion and with less motion (MF2-R27)
      await stand(g, at[0], at[2], F, 1); await g.ev(r => { const R = document.getElementById('reduced'); if (R.checked !== r) R.click(); const z = window.__vlZipV3; z.voice(true); z.feel('sorrow', .5); }, red); await sim(g, 4); await lens(g, 1.7, .2, 1.15, .1); await pic(g, `quiet-${red ? 'less' : 'full'}`);
      await g.ev(() => { const z = window.__vlZipV3; z.voice(false); z.feel('calm', .3); }); await sim(g, 5); await lens(g, 1.7, .2, 1.15, .1); await pic(g, `quiet-${red ? 'less' : 'full'}-back`); await g.ev(() => { const R = document.getElementById('reduced'); if (R.checked) R.click(); });
    }
    if (DO.includes('surf')) {   // his clips on a board, seen on the ground from ahead, from his front and from behind (LW1-R19)
      const mod = await g.ev(() => performance.getEntriesByType('resource').map(r => r.name).find(n => /people\/clip-library\.js/.test(n))); await g.ev(async m => { await (await import(m)).useClipFiles('zipRide'); }, mod);
      for (const [n, t] of [['SurfRideL', 1.5], ['SurfToesL', 1.5], ['SurfHeelsL', 1.5], ['SurfTuckL', 1.5], ['SurfJoyL', 1.2], ['SurfRideR', 1.5]]) { await stand(g, at[0], at[2], F, 1); await g.ev(([n, t]) => { const z = window.__vlZipV3, s = window.__arcade.snapshot().position; z.act(n, { loop: n !== 'SurfJoyL', blend: .2 }); if (n === 'SurfJoyL') z.feel('joy', .4); window.__arcade.simulate(t); }, [n, t]); for (const [v, a] of [['way', n.endsWith('R') ? -1 : 1], ['front', 0], ['back', Math.PI]]) { const [x, , z] = await g.at(); await g.ev(([x, z, y]) => window.__arcade.frame([x + Math.sin(y) * 2.6, 1.0, z + Math.cos(y) * 2.6], [x, .7, z]), [x, z, F + a + Math.PI]); await pic(g, `surf-${n}-${v}`); } await g.ev(() => { window.__vlZipV3.act(null); window.__vlZipV3.feel('calm', .2); }); }
    }
    if (DO.includes('idle')) {   // what he does when nobody asks anything of him (for IM1), from behind and from his front; and the mouth opened wide while he is mute (for AF1)
      const mod = await g.ev(() => performance.getEntriesByType('resource').map(r => r.name).find(n => /people\/clip-library\.js/.test(n))); await g.ev(async m => { await (await import(m)).useClipFiles('zipIdle', 'zipLeap'); }, mod);
      for (const [n, ts] of [['IdleNod', [2.9, .45, 1.2]], ['IdleHands', [1.2, .7, 2.2]], ['IdleStatue', [2.1, 2.8, .9]], ['IdleSit', [1, .97]], ['IdleSitLoop', [2]], ['IdleSitUp', [.7]], ['LeapUp', [.45]], ['LeapGlide', [1]], ['LeapGlideL', [1]], ['LeapFall', [.6]], ['LeapLand', [.3]], ['LeapLandRun', [.2]]]) { await stand(g, at[0], at[2], F, .6); await g.ev(n => window.__vlZipV3.act(n, { loop: /Loop|Glide|Fall/.test(n), hold: n === 'IdleSit' || n === 'LeapUp', blend: .1 }), n); let k = 0;
        for (const t of ts) { await sim(g, t); for (const [v, a] of [['front', .3], ['back', Math.PI]]) { const [x, , z] = await g.at(); await g.ev(([x, z, y]) => window.__arcade.frame([x + Math.sin(y) * 2.7, 1.1, z + Math.cos(y) * 2.7], [x, .75, z]), [x, z, F + a + Math.PI]); await pic(g, `idle-${n}-${k}-${v}`); } k++; } await g.ev(() => window.__vlZipV3.act(null)); }
      await stand(g, at[0], at[2], F, 1); for (const m of [false, true]) { await g.ev(m => { window.__vlZipV3.voice(m); window.__vlZipV3.express('gape', .3); }, m); await sim(g, 1.5); await faceLens(g, .62); await pic(g, 'idle-gape-' + (m ? 'mute' : 'free')); } await g.ev(() => { window.__vlZipV3.express(null); window.__vlZipV3.voice(false); });
    }
    if (DO.includes('hair')) {   // a run and a stop, his hair from behind and from the side (ZM1-D2); each lock's bend, and how unlike each other they are
      await stand(g, at[0], at[2], +(process.env.ZM1_RUN ?? 0)); const bend = () => g.ev(() => window.__vlZipV3.state().crown.map(v => +v.toFixed(2)));
      await g.ev(() => window.__arcade.simulate(1.2, { keys: ['KeyW'] })); g.log('locks running', await bend()); for (let i = 0; i < 6; i++) { await sim(g, .07); g.log('locks after the stop', i, await bend()); await faceLens(g, .95, i % 2 ? 2.2 : Math.PI); await pic(g, 'hair-stop-' + i); }
      await sim(g, 1.5); for (const [n, a] of [['back', Math.PI], ['side', 1.6], ['front', .3]]) { await faceLens(g, .95, a); await pic(g, 'hair-' + n); }
    }
    if (DO.includes('beside')) {   // someone close beside him, on the side his scarf blows to: how deep its tails go into their arms and trunk, with the mend and without (ZM1-D1)
      const p = (await folk(g)).map(p => [Math.hypot(p[1] - at[0], p[3] - at[2]), p]).sort((a, b) => a[0] - b[0])[0][1]; g.log('beside whom', p);
      for (const on of [false, true]) { await g.ev(on => { const S = window.__vlZipV3.body.senses; window.__zm1Limbs ??= S.limbs; S.limbs = on ? window.__zm1Limbs : () => ({ list: [], n: 0 }); }, on); await stand(g, p[1] - .42, p[3] - .22, F, 1.5);
        g.log('scarf in them ' + (on ? 'mended' : 'before'), JSON.stringify(await g.ev(() => { let deep = 0, inside = 0, all = 0, n = 0; const S = window.__vlZipV3.body; for (let k = 0; k < 60; k++) { window.__arcade.simulate(1 / 20); const L = window.__zm1Limbs.call(S.senses); n = L.n; for (const t of S.tails) for (const q of t.strip.points) { all++; let d = 0; for (let i = 0; i < L.n; i++) { const { a, b, r } = L.list[i], ab = b.clone().sub(a), u = Math.max(0, Math.min(1, q.clone().sub(a).dot(ab) / ab.lengthSq())); d = Math.max(d, r - a.clone().addScaledVector(ab, u).distanceTo(q)); } if (d > .01) inside++; deep = Math.max(deep, d); } } return { limbs: n, deepest: +deep.toFixed(3), inside, all }; })));
        for (const [i, a] of [.4, 2.4].entries()) { await lens(g, 2.3, a, 1.0, .2); await pic(g, `beside-${on ? 'mended' : 'before'}-${i}`); } } }
    if (DO.includes('skin')) {   // his skin from near to the play's own distance, and in the play's own view
      await stand(g, at[0], at[2], F, 1); for (const [n, d, h, a] of [['chest', .75, 1.12, .35], ['near', 1.3, 1.0, .35], ['talk', 2.3, .9, .35], ['far', 4.2, .85, .35], ['back', 1.5, 1.0, Math.PI]]) { await lens(g, d, a, h, .05); await pic(g, 'skin-' + n); }
      for (let i = 0; i < 3; i++) { await sim(g, .35); await lens(g, .75, .35, 1.12, .05); await pic(g, 'skin-chest-later-' + i); } await stand(g, at[0], at[2], 0, 1); await g.ev(() => window.__arcade.frame(null)); await sim(g, .05); await pic(g, 'skin-play');
    }
    if (DO.includes('walk')) {   // walking (held to a walk's pace by `walkTo` in short steps is a run: so his speed is read), then running, from behind and from the side
      await stand(g, at[0], at[2], +(process.env.ZM1_RUN ?? 0)); let n = 0; const back = await g.ev(() => { const r = window.__vlDebug.zipRig, u = r.update.bind(r); window.__zm1Slow = 0; r.update = (dt, sp, red) => u(dt, window.__zm1Slow || sp, red); return true; });
      for (const [tag, slow] of [['walk', 1.4], ['run', 0]]) { await stand(g, at[0], at[2], +(process.env.ZM1_RUN ?? 0)); await g.ev(s => { window.__zm1Slow = s; window.__arcade.frame(null); }, slow); for (let i = 0; i < 12; i++) { await g.ev(() => { window.__arcade.simulate(.08, { keys: ['KeyW'] }); }); await pic(g, `walk-${tag}-${String(n++).padStart(2, '0')}`); } await lens(g, 3, 1.4, .8, .1); await pic(g, `walk-${tag}-side`); } await g.ev(() => { window.__zm1Slow = 0; });
    }
    if (DO.includes('move')) {
      await stand(g, at[0], at[2], +(process.env.ZM1_RUN ?? 0)); let n = 0; const step = async (tag, k, key) => { for (let i = 0; i < k; i++) { await g.ev(key => { window.__arcade.simulate(.1, key ? { keys: [key] } : {}); }, key); await pic(g, `move-${String(n++).padStart(2, '0')}-${tag}`); } };
      await step('run', 9, 'KeyW'); await step('stop', 9, null); await step('turn', 5, 'KeyA'); await step('still', 3, null);
    }
    if (DO.includes('make')) {
      await stand(g, at[0], at[2], F); await g.ev(() => window.__arcade.hold(false)); await shut(g);
      for (const w of ['kite', 'house']) { await g.say(w); await g.ev(() => window.__arcade.hold(true)); for (let i = 0; i < 14; i++) { await sim(g, .1); await pic(g, `make-${w}-${String(i).padStart(2, '0')}`); await g.wait(120); } await g.ev(() => window.__arcade.hold(false)); g.log('things', await g.ev(() => window.__vlPlay.things)); await g.wait(4000); }
    }
  });
  await run(['answer'], { film: 0, run: 'gate' }, async g => {   // the Gate's scene itself, watched in its own time, to the end of his answer
    const t0 = Date.now(); let n = 0, after = 0; while (Date.now() - t0 < 60000 && after < 12) { const s = await g.ev(() => window.__vlRun.gateShot); await pic(g, `answer-${String(n++).padStart(2, '0')}-${s.shot ?? 'none'}-${s.answer}`); if (s.answer >= 0) after++; await g.wait(s.shot ? 350 : 1200); }
  });
  for (const [n, re] of [['nopic', /zip-v5-form/], ['noglb', /zip-v5(-mid|-low)?\.glb/]]) await run([n], { film: 0 }, async g => {   // a file that fails: today's body stands there (R3)
    await g.wait(3000); g.log('R3 ' + n, JSON.stringify(await g.ev(() => { const L = []; window.__vlDebug.zipRig.root.traverse(o => { if (o.isSkinnedMesh) L.push([o.name, o.material.customProgramCacheKey?.().slice(0, 12)]); }); return L; }))); await stand(g, ...[-1.2, 5.6, 2.4], 1); await lens(g, 2.3, .4, 1.1, .15); await pic(g, n);
  }, async page => { await page.route(re, r => r.abort()); });
  await run(['dark'], { film: 0 }, async g => { await g.wait(5000); await shut(g); await hide(g); await stand(g, 1.7, -4.2, 0, 1.5); await four(g, 'dark'); await stand(g, 1.7, -7.5, 0, 1.5); await four(g, 'dark2'); });
  await run(['pool'], { film: 0, pf3: 'inward' }, async g => { await g.wait(5000); await shut(g); await hide(g); await stand(g, 2.5, -26.4, 0, 1.5); await four(g, 'pool'); });
} finally { back(); process.exit(process.exitCode ?? 0); }
