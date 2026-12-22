// Task ZN1: Zip as a player sees him: the play camera, at a talk, close; in the court's sun, the dark passage, the pool. A look run:
//   VL_LOOK=1 node tools/probes/zn1-look.mjs <build>/out <out dir> 844x390 court,dark,pool,feel,move,make[,low]
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'court,dark,pool'] = process.argv.slice(2), DO = todo.split(',');
const extra = Object.fromEntries((process.env.ZN1_QUERY ?? '').split('&').filter(Boolean).map(s => s.split('=')));
const back = await takeLock('zn1');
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
const lens = (g, dist, ang, h, up = .1, side = 0) => g.ev(([d, a, h, up, side]) => { const A = window.__arcade, s = A.snapshot(), p = s.position, r = window.__vlDebug.zipRig, ch = r.bones.Chest, f = ch.localToWorld(ch.position.clone().set(0, 0, -1)).sub(ch.getWorldPosition(ch.position.clone())), y = Math.atan2(f.x, f.z) + a, sx = Math.cos(y) * side, sz = -Math.sin(y) * side; A.frame([p[0] + Math.sin(y) * d + sx, p[1] + h + up, p[2] + Math.cos(y) * d + sz], [p[0] + sx, p[1] + h, p[2] + sz]); r.root.traverse(o => { const m = o.material; if (m && m.alphaHash) m.opacity = 1; }); A.draw(); }, [dist, ang, h, up, side]);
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
try {
  await run(['court', 'feel', 'move', 'make', 'form'], { film: 0 }, async g => {
    await g.wait(5000); await shut(g); await hide(g); g.log('folk', await folk(g)); const at = await g.at(); g.log('stands', at);
    const F = +(process.env.ZN1_FACE ?? 2.4);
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
      await stand(g, at[0], at[2], +(process.env.ZN1_RUN ?? 0)); let n = 0; const step = async (tag, k, key) => { for (let i = 0; i < k; i++) { await g.ev(key => { window.__arcade.simulate(.1, key ? { keys: [key] } : {}); }, key); await pic(g, `move-${String(n++).padStart(2, '0')}-${tag}`); } };
      await step('run', 9, 'KeyW'); await step('stop', 9, null); await step('turn', 5, 'KeyA'); await step('still', 3, null);
    }
    if (DO.includes('make')) {
      await stand(g, at[0], at[2], F); await g.ev(() => window.__arcade.hold(false)); await shut(g);
      for (const w of ['kite', 'house']) { await g.say(w); await g.ev(() => window.__arcade.hold(true)); for (let i = 0; i < 14; i++) { await sim(g, .1); await pic(g, `make-${w}-${String(i).padStart(2, '0')}`); await g.wait(120); } await g.ev(() => window.__arcade.hold(false)); g.log('things', await g.ev(() => window.__vlPlay.things)); await g.wait(4000); }
    }
  });
  await run(['dark'], { film: 0 }, async g => { await g.wait(5000); await shut(g); await hide(g); await stand(g, 1.7, -4.2, 0, 1.5); await four(g, 'dark'); await stand(g, 1.7, -7.5, 0, 1.5); await four(g, 'dark2'); });
  await run(['pool'], { film: 0, pf3: 'inward' }, async g => { await g.wait(5000); await shut(g); await hide(g); await stand(g, 2.5, -26.4, 0, 1.5); await four(g, 'pool'); });
} finally { back(); process.exit(process.exitCode ?? 0); }
