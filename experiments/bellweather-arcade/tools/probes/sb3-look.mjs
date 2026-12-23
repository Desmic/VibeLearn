// Task SB3: speech and words in the picture, watched (sb1-watch.mjs keeps every line's places). A look run:
//   VL_LOOK=1 node tools/probes/sb3-look.mjs <build>/out <out dir> 844x390 scene,bell,drop,arch
//   scene  the Warden's scene as it plays (always; the rest follows it in the shell)      bell  the word said too early at the thin place, the gardener behind the lens
//   drop   words he lacks fall as letters and people pass                                 arch  out by the bell, the words on things passed close, Mira's word flying to him
// or `loss` alone: no scene, the loss at once (F8): the page read, the words on things walked past, a wrong thing made four times (its mark)
import { openGame, takeLock } from './lib/player.mjs';
import { watchSpeech } from './sb1-watch.mjs';
const [root, out, size = '844x390', todo = 'scene,bell,drop,arch'] = process.argv.slice(2), DO = todo.split(','), C = [.3, 2.6], SEAM = -.8, ang = (r, a = SEAM) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
process.env.TMP = process.env.TEMP = 'E:/Projects/VibeLearn/_scratch_review/sb3/tmp'; (await import('node:fs')).mkdirSync(process.env.TMP, { recursive: true });
const back = await takeLock('sb3'); let g, w;
const strip = async (name, n, gap) => { for (let i = 0; i < n; i++) { await g.still(name + i); await g.wait(gap); } };
const stand = async l => g.log('STAND', l, JSON.stringify(await g.ev(() => window.__vlHudWorld.standing().map(s => ({ who: s.who, text: s.text.slice(0, 30), box: s.box.map(Math.round), at: s.at.map(Math.round), face: !!s.face })))));
try {
  if (DO.includes('mark')) {   // things that cannot reach the loose page: the mark over them
    g = await openGame({ root, out, size, query: { film: 0 } }); w = await watchSpeech(g); await g.wait(3000); g.log('REMOTE the page is let loose'); await g.ev(() => window.__vlPlay.loosePage()); await g.wait(5000);
    for (const t of ['lantern', 'house', 'bell', 'boat', 'lantern']) { await g.say(t); await strip('mark-' + t, 9, 420); }
    await g.say('gribble the'); await strip('nothing', 8, 350);
  } else if (DO.includes('gap')) {   // before the gap, words read: EGG, then BRIDGE and across it (N09, D1222-35)
    g = await openGame({ root, out, size, query: { film: 0, pf3: 'gap' } }); w = await watchSpeech(g); await g.wait(5000); g.log('at', await g.at?.());
    await g.say('egg'); await strip('egg', 12, 420); await g.say('bridge'); await strip('bridge', 8, 400);
    const z = await g.ev(() => window.__arcade.snapshot().position); void g.goTo(2.5, -21.6, 14000); await strip('cross', 26, 380); g.log('from', z);
  } else if (DO.includes('thumb')) {   // CR3b-02: the drawn thumb; CR3b-06: a quick swipe through a stall is no film cut
    g = await openGame({ root, out, size, query: { film: 0 } }); w = await watchSpeech(g);
    const S = () => g.ev(() => { const b = document.querySelector('.stick-base'), h = document.querySelector('.control-hint'), a = document.querySelector('.context-act'); return { stick: b && b.getBoundingClientRect().width, hint: h && !h.hidden, text: h?.textContent, act: a && !a.hidden ? a.dataset.action + '|' + a.dataset.label : null, ghost: localStorage.getItem('bellweather.hud.ghost.2'), scene: document.querySelector('.cutscene') !== null }; });
    g.log('REMOTE a finger has touched the page (its input mode is touch; a key would put it back)'); await g.ev(() => window.dispatchEvent(new PointerEvent('pointerdown', { pointerType: 'touch' })));
    for (let i = 0; i < 26; i++) { await g.still('thumb' + i); g.log('THUMB', i, JSON.stringify(await S())); await g.wait(300); }
    for (const far of [160, 420]) {
      await g.ev(() => window.__vlGuide.bark('Zip', 'Letters again. Good for standing on, not much else.', 8)); await g.wait(1500); const cam = () => g.ev(() => ({ q: window.__vlDebug.camera?.quaternion.toArray() ?? null, lines: window.__vlHudWorld.standing().map(s => [s.text.slice(0, 20), s.box.map(Math.round)]) }));
      const W = +size.split('x')[0], H = +size.split('x')[1], a = await cam(); await g.still('swipe-before' + far);
      g.log('REMOTE a stall of .35 s with a swipe inside it'); await g.page.mouse.move(W * .7, H * .5); await g.page.mouse.down(); await g.wait(60);
      const busy = g.ev(() => { const t = performance.now(); while (performance.now() - t < 350); }); await Promise.all([busy, g.page.mouse.move(W * .7 - far, H * .5, { steps: 6 })]); await g.page.mouse.up(); await g.wait(200); const b = await cam();
      const d = a.q && b.q ? 2 * Math.acos(Math.min(1, Math.abs(a.q.reduce((s, x, i) => s + x * b.q[i], 0)))) : null; g.log('SWIPE', far, 'turned', d, JSON.stringify(a.lines), '>', JSON.stringify(b.lines)); await g.still('swipe-after' + far); await g.wait(6000);
    }
  } else if (DO.includes('loss')) {
    g = await openGame({ root, out, size, query: { film: 0 } }); w = await watchSpeech(g); await g.wait(3000); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape');
    await g.page.keyboard.press('F8'); await g.wait(5000); const pg = await g.ev(() => window.__vlDebug.scene?.getObjectByName?.('mira-page-ground')?.position.toArray() ?? null); g.log('page', pg);
    if (pg) { void g.goTo(pg[0], pg[2], 6000); await strip('page', 14, 260); }
    const src = await g.ev(() => window.__vlPlay.sources?.map?.(s => ({ at: s.at, w: s.words ?? s.s?.words })) ?? null); g.log('sources', src);
    for (const [x, z] of [[-1.4, 3.6], [1.7, 2.2], [1.7, -3.2], [2.3, -6.6]]) { void g.goTo(x, z, 7000); await strip('walk', 14, 330); }
    for (const t of ['chair', 'chair', 'chair', 'chair']) { await g.say(t); await strip('wrong', 6, 450); }
  } else {
    g = await openGame({ root, out, size, query: { film: 0, run: 'warden' } }); w = await watchSpeech(g);
    await g.until('scene', () => window.__vlRun.phase === 'scene', 60000); await g.until('after', () => window.__vlRun.phase === 'after', 150000); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 15000); await g.wait(2500);
    if (DO.includes('drop')) for (const t of ['bridge', 'lantern', 'garden', 'egg']) { await g.say(t); await strip(t, 9, 520); await stand(t); }
    if (DO.includes('bell')) { await g.goTo(...ang(3.9), 9000); await g.face(...ang(9)); await g.wait(500); for (let k = 0; k < 3 && !(await g.ev(() => ['opening', 'open'].includes(window.__vlPlay.trap.state))); k++) { await g.say('bell'); for (let i = 0; i < 9; i++) { await g.still('bell' + k + i); await stand('bell'); await g.wait(650); } } await g.wait(6000); }
    if (DO.includes('arch')) for (const [x, z] of [[1.7, 2.2], [1.7, -3.4], [1.7, 1.5], [2.3, -6.8], [2.3, -9.6]]) { void g.goTo(x, z, 8000); await strip('arch', 14, 360); await stand('arch'); }
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (w) await w.stop().catch(e => console.error(e.message)); if (g) await g.close().catch(() => {}); back(); }
