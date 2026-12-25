// Task ZT1, job 3: what every take needs, and the take of the level, as stills from the running game. A look run (landscape, muted):
//   VL_LOOK=1 node tools/probes/zt1-build.mjs <copy>/out <out dir> [turn,talk,hush,idle,stance]
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const [root, out, todo = 'turn,talk,hush,idle,stance'] = process.argv.slice(2), DO = todo.split(',');
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
mkdirSync(out, { recursive: true }); const back = await takeLock('zt1');
const F = 2.4;
const pic = async (g, name) => { await g.wait(80); await g.page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 92 }); };
const solid = () => { window.__vlDebug.zipRig.root.traverse(o => { const m = o.material; if (m && m.alphaHash) m.opacity = 1; }); window.__arcade.draw(); };
const lensFor = (g, share, ang = 0, drop = 0) => g.ev(([share, a, drop]) => { const D = window.__vlDebug, h = D.zipRig.bones.Head, V = h.position, c = h.localToWorld(V.clone().set(0, .09, -.03)), n = h.localToWorld(V.clone().set(0, .09, -1.03)).sub(c), y = Math.atan2(n.x, n.z) + a, d = .15 / share / Math.tan(D.camera.fov * Math.PI / 360); c.y -= drop; return { p: [c.x + Math.sin(y) * d, c.y + .02, c.z + Math.cos(y) * d], t: [c.x, c.y, c.z] }; }, [share, ang, drop]);
const through = (g, L) => g.ev(L => { window.__arcade.frame(L ? L.p : null, L ? L.t : undefined); }, L);
const size = async (g, w, h) => { await g.page.setViewportSize({ width: w, height: h }); await g.wait(700); };
/** his body alone goes on by `secs`; the world stands */
const live = (g, secs) => g.ev(s => { for (let t = 0; t < s; t += 1 / 60) window.__vlDebug.zipRig.update(1 / 60, 0, false); }, secs);
const shot = async (g, name, L) => { await through(g, L); await g.ev(solid); await pic(g, name); };
const stand = (g, at, turn, look) => g.ev(([x, z, f, turn, look]) => { const A = window.__arcade; A.hold(true); A.frame(null); window.__vlZipV3.express(null, .1); window.__vlZipV3.feel('calm', .1); window.__vlZipV3.act(null); A.pose(x, z, f + turn, .12, 3.4, f); window.__vlZipV3.settleTurn(); const c = A.snapshot().camera; window.__vlZipLook(look ? window.__vlDebug.camera.position.clone().set(c[0], c[1] - .25, c[2]) : null); A.simulate(2.5); }, [at[0], at[2], F, turn, look]);
/** the face's lens only, on the spot he stands */
const game = async (query, play) => { let g; try { g = await openGame({ root, out, size: '1920x1080', query }); await g.page.addStyleTag({ content: HIDE }); await g.wait(5000); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape'); await g.wait(500); await play(g); } catch (e) { console.error('BROKE', String(e.stack ?? e).slice(0, 700)); process.exitCode = 1; } finally { await g?.close().catch(() => {}); } };
const FACE = Math.PI - .45;
/** a stressed sound in the middle of a word: his own lip shapes, held */
const talk = async (g, w, secs = .35) => { await g.ev(w => window.__vlZipV3.mouth(w), w); await live(g, secs); };
const AH = { open: .85, wide: .1, round: .1, closed: 0, teeth: .1 }, EE = { open: .4, wide: .8, round: 0, closed: 0, teeth: .5 };
try {
  for (const [take, parts] of [[1, 'stance,edge,lids'], [0, 'stance'], [1, 'turn,talk,idle,hush'], [1, 'seal'], [1, 'fix'], [2, 'face'], [3, 'face'], [4, 'face']]) {
    const T = 't' + take, WANT = parts.split(',').filter(x => todo.split(',').includes(x)); if (!WANT.length) continue; DO.splice(0, 99, ...WANT);
    await game({ film: 0, take, ...(parts === 'seal' ? { run: 'warden', pf3: 'seal' } : {}) }, async g => {
      const at = await g.at(); if (!DO.includes('idle')) await g.ev(() => { window.__vlZipNotices.hold('zt1'); });
      if (take === 1 && DO.includes('turn')) {   // the colour split: the same frozen instant with one thing changed at a time
        await g.page.exposeFunction('zt1note', s => g.log(s)); const w = g.page.waitForFunction(() => /firstMade|delight/.test(window.__vlZipV3.state().expression ?? ''), null, { timeout: 60000, polling: 'raf' });
        await g.say('a red kite'); await w; await g.wait(900); await g.ev(() => window.__arcade.hold(true)); g.log('first', await g.ev(() => window.__vlZipV3.state().expression));
        const L = await lensFor(g, .33, .3); await shot(g, 'turn-soft', L);
        const has = await g.ev(async () => { const a = await import('/src/zip/zip-v3.js'), b = await import('/src/kit/live-shadow.js'); window.__zt = { turn: a.ZIP_FACE_TURN, stand: b.STAND_IN_LIGHT }; return !!(a.ZIP_FACE_TURN && b.STAND_IN_LIGHT); }); g.log('switches', has);
        await g.ev(() => window.__zt.turn.value.set(.06, .20, 1)); await shot(g, 'turn-old', L);
        await g.ev(() => { window.__zt.stand.value = 0; }); await shot(g, 'turn-old-noshadow', L); await g.ev(() => window.__zt.turn.value.set(0, .8, .15)); await shot(g, 'turn-soft-noshadow', L); await g.ev(() => { window.__zt.stand.value = 1; });
        await g.ev(() => { window.__sun = []; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight) { window.__sun.push([o, o.intensity]); o.intensity = 0; } }); }); await shot(g, 'turn-nosun', L); await g.ev(() => { for (const [o, k] of window.__sun) o.intensity = k; });
        await shot(g, 'turn-play', null); await size(g, 844, 390); await shot(g, 'turn-play844', null); await size(g, 1920, 1080); await g.ev(() => window.__arcade.hold(false)); await g.wait(7000);
      }
      if (!DO.includes('seal')) await stand(g, at, FACE, true); const L = await lensFor(g, .33, .3), M = await lensFor(g, .15, .3, .16);
      const zt = () => g.ev(async () => { const a = await import('/src/zip/zip-v3.js'), b = await import('/src/kit/live-shadow.js'); window.__zt = { turn: a.ZIP_FACE_TURN, stand: b.STAND_IN_LIGHT }; });
      const sun = k => g.ev(k => { window.__sun ??= []; if (!window.__sun.length) window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight) window.__sun.push([o, o.intensity]); }); for (const [o, i] of window.__sun) o.intensity = i * k; }, k);
      if (DO.includes('edge')) {   // the sun square on one cheek: the painted edge must fall down the middle of his face
        await zt(); const az = await g.ev(() => { let s; window.__vlDebug.scene.traverse(o => { if (o.isDirectionalLight && (!s || o.intensity > s.intensity)) s = o; }); const p = s.getWorldPosition(s.position.clone()).sub(s.target.getWorldPosition(s.position.clone())); return Math.atan2(p.x, p.z); }); g.log('sun', az.toFixed(2));
        await stand(g, at, az + Math.PI * 1.5 - F, false); const E = await lensFor(g, .42, 0);
        for (const [n, soft, shade, k] of [['old', 0, 1, 1], ['soft', 1, 1, 1], ['old-noshade', 0, 0, 1], ['soft-noshade', 1, 0, 1], ['old-nosun', 0, 1, 0]]) { await g.ev(([soft, shade]) => { window.__zt.turn.value.set(...(soft ? [0, .8, .15] : [.06, .2, 1])); window.__zt.stand.value = shade; }, [soft, shade]); await sun(k); await shot(g, 'edge-' + n, E); }
        await sun(1); await g.ev(() => { window.__zt.turn.value.set(0, .8, .15); window.__zt.stand.value = 1; });
        await stand(g, at, az + Math.PI * 1.25 - F, false); { const E2 = await lensFor(g, .42, 0); for (const [n, soft] of [['old', 0], ['soft', 1]]) { await g.ev(soft => window.__zt.turn.value.set(...(soft ? [0, .8, .15] : [.06, .2, 1])), soft); await shot(g, 'edge45-' + n, E2); } } await stand(g, at, az + Math.PI * 1.5 - F, false);
        if (DO.includes('lids')) { await g.ev(() => window.__vlZipV3.express('closed', .1)); await live(g, 1); await shot(g, 'lids-side', E); await g.ev(() => window.__zt.turn.value.set(.06, .2, 1)); await shot(g, 'lids-side-oldturn', E); await g.ev(() => window.__zt.turn.value.set(0, .8, .15)); }
      }
      if (DO.includes('seal')) {   // V6-20: where he stands before the seal's stone, in profile, voiceless and not, the head's light as it was and as it is
        await g.until('scene over', () => window.__vlRun.phase === 'after', 150000); await g.ev(() => { const v = window.__arcade.snapshot().view; window.__arcade.pose(2.5, -38, 0, v.pitch, v.zoom, 0); }); await g.wait(3000);
        await zt(); await g.ev(() => { window.__arcade.hold(true); window.__vlZipV3.settleTurn(); }); g.log('at', JSON.stringify(await g.at())); g.log('body', JSON.stringify(await g.ev(() => window.__vlZipV3.state())).slice(-700)); await shot(g, 'seal-play', null);
        const head = own => g.ev(own => window.__vlDebug.zipRig.root.traverse(o => { if (o.name === 'ZipHead' && o.isMesh) window.__vlFigureLight.set(o, { own }); }), own);
        for (const [side, a] of [['left', Math.PI / 2], ['right', -Math.PI / 2]]) { const P = await lensFor(g, .3, a);
          for (const [n, turn, own] of [['old', [.06, .2, 1], .1], ['oldturn', [.06, .2, 1], .4], ['new', [0, .8, .15], .4]]) { await g.ev(t => window.__zt.turn.value.set(...t), turn); await head(own); await shot(g, `seal-${side}-${n}`, P); } }
        await size(g, 844, 390); await shot(g, 'seal-new844', await lensFor(g, .3, Math.PI / 2)); await size(g, 1920, 1080);
      }
      if (DO.includes('lids')) { await stand(g, at, FACE, true); const E = await lensFor(g, .42, 0); await g.ev(() => window.__vlZipV3.express('loss', .1)); await live(g, 1); await shot(g, 'lids-loss', E); await g.ev(() => window.__vlZipV3.express('closed', .1)); await live(g, 1); await shot(g, 'lids-shut', E); await size(g, 844, 390); await shot(g, 'lids-shut844', E); await size(g, 1920, 1080); await g.ev(() => window.__vlZipV3.express(null, .1)); await live(g, 1); }
      if (DO.includes('face')) { await shot(g, `${T}-face`, L); g.log('take', take, JSON.stringify(await g.ev(() => window.__vlZipV3.state())).slice(0, 300)); }
      if (DO.includes('fix')) {   // the lower teeth in the silent call, the lids open and shut, the turn to look
        await shot(g, 'fix-open', await lensFor(g, .42, 0)); await g.ev(() => window.__vlZipV3.express('closed', .1)); await live(g, 1); await shot(g, 'fix-shut', await lensFor(g, .42, 0)); await g.ev(() => window.__vlZipV3.express(null, .1)); await live(g, 1);
        for (const n of ['call', 'gape']) { await g.ev(n => window.__vlZipV3.express(n, .2), n); await live(g, 1.6); const C = await lensFor(g, .42, .3); await shot(g, `fix-${n}`, C); await size(g, 844, 390); await shot(g, `fix-${n}844`, C); await size(g, 1920, 1080); } await g.ev(() => window.__vlZipV3.express(null, .1)); await live(g, 1); await talk(g, AH); await shot(g, 'fix-ah', L); await talk(g, null, 1);
        await stand(g, at, 0, false); await shot(g, 'fix-ahead', null); for (const [n, a] of [['left', .8], ['right', -.8]]) { await g.ev(a => { const r = window.__vlDebug.zipRig.root, p = r.position, y = r.rotation.y; window.__vlZipLook(p.clone().set(p.x - Math.sin(y + a) * 4, p.y + 1.2, p.z - Math.cos(y + a) * 4)); }, a); await live(g, 2); await shot(g, `fix-look-${n}`, null); }
        await size(g, 844, 390); await shot(g, 'fix-look-right844', null); await size(g, 1920, 1080); await g.ev(() => window.__vlZipLook(null));
      }
      if (DO.includes('talk')) {
        await shot(g, `${T}-rest-close`, L); await talk(g, AH); await shot(g, `${T}-ah-close`, L); await shot(g, `${T}-ah-talk`, M); await talk(g, EE); await shot(g, `${T}-ee-close`, L);
        await size(g, 844, 390); await talk(g, AH); await shot(g, `${T}-ah-talk844`, M); await size(g, 1920, 1080); await talk(g, null, 1);
        if (take === 1) for (const [id, face] of [['small', 4]]) { await g.ev(n => window.__vlZipV3.take(n), face); await live(g, 1.5); await shot(g, `teeth-${id}`, L); await g.ev(() => window.__vlZipV3.take(1)); await live(g, 1); }
      }
      if (DO.includes('stance')) { await stand(g, at, FACE, true); await shot(g, `${T}-front`, null); await stand(g, at, 0, false); await shot(g, `${T}-behind`, null); await size(g, 844, 390); await shot(g, `${T}-behind844`, null);
        await g.ev(() => { const p = window.__vlDebug.zipRig.root.position; const y = window.__vlDebug.zipRig.root.rotation.y; window.__vlZipLook(p.clone().set(p.x - Math.sin(y - .7) * 4, p.y + 1.2, p.z - Math.cos(y - .7) * 4)); window.__arcade.simulate(1.5); }); await shot(g, `${T}-looks844`, null); await size(g, 1920, 1080); await shot(g, `${T}-looks`, null); await g.ev(() => window.__vlZipLook(null)); }
      if (take === 1 && DO.includes('idle')) {   // standing in the running game, nothing asked of him
        await stand(g, at, 0, false); await g.ev(() => { window.__arcade.frame(null); window.__arcade.hold(false); }); let was = ''; const t0 = Date.now();
        while (Date.now() - t0 < 95000) { const s = await g.ev(() => ({ a: window.__vlZipV3.state().acting, n: window.__vlZipNotices.state })); const k = s.n.showing + '/' + s.a; if (k !== was) { g.log(((Date.now() - t0) / 1000).toFixed(1), k, 'still', s.n.still, 'eyes', s.n.eyes); was = k; if (/^idle/.test(s.n.showing ?? '')) for (const [i, w] of [[1, 1600], [2, 1900]]) { await g.wait(w); await pic(g, `idle-${s.n.showing.slice(5)}-${i}-${Math.round((Date.now() - t0) / 1000)}`); } } await g.wait(250); }
        g.log('log', JSON.stringify(await g.ev(() => window.__vlZipNotices.log)));
      }
      if (take === 1 && DO.includes('hush')) {
        await stand(g, at, FACE, true); await g.ev(() => window.__vlZipV3.voice(true)); await g.ev(() => window.__arcade.simulate(5)); const H = await lensFor(g, .33, .3); await live(g, .5); await shot(g, 'hush-close', H); await size(g, 844, 390); await shot(g, 'hush-close844', H); await size(g, 1920, 1080); await shot(g, 'hush-play', null);
        for (const [n, f] of [['curiosity', 'feel'], ['joy', 'feel'], ['call', 'express']]) { await g.ev(([n, f]) => window.__vlZipV3[f](n, .3), [n, f]); await live(g, 1.6); await shot(g, `hush-${n}`, H); if (f === 'express') await g.ev(() => window.__vlZipV3.express(null, .2)); else await g.ev(() => window.__vlZipV3.feel('calm', .2)); }
        await live(g, 1.5); await size(g, 844, 390); await shot(g, 'hush-play844', null); await size(g, 1920, 1080);
      }
    });
  }
} finally { back(); }
