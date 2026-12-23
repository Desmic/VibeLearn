// Task ZM1 (from zn1-look.mjs): Zip as a player sees him: the play camera, at a talk, close; in the court's sun, the dark passage, the pool. A look run:
//   VL_LOOK=1 node tools/probes/zm1-look.mjs <build>/out <out dir> 844x390 court,dark,pool,feel,move,make,form,face,acts
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'court,dark,pool'] = process.argv.slice(2), DO = todo.split(',');
const extra = Object.fromEntries((process.env.ZM1_QUERY ?? '').split('&').filter(Boolean).map(s => s.split('=')));
const back = await takeLock('zm1');
async function run(names, query, play) {
  if (!names.some(n => DO.includes(n))) return; let g;
  try { g = await openGame({ root, out: `${out}/${names[0]}`, size, query: { ...query, ...extra } }); await play(g); }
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
  await run(['court', 'feel', 'move', 'make', 'form', 'face', 'acts', 'rows', 'gate'], { film: 0 }, async g => {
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
  await run(['dark'], { film: 0 }, async g => { await g.wait(5000); await shut(g); await hide(g); await stand(g, 1.7, -4.2, 0, 1.5); await four(g, 'dark'); await stand(g, 1.7, -7.5, 0, 1.5); await four(g, 'dark2'); });
  await run(['pool'], { film: 0, pf3: 'inward' }, async g => { await g.wait(5000); await shut(g); await hide(g); await stand(g, 2.5, -26.4, 0, 1.5); await four(g, 'pool'); });
} finally { back(); process.exit(process.exitCode ?? 0); }
