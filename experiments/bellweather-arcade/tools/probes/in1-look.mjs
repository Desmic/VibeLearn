// Task IN1: the living pool.
//   VL_LOOK=1 node tools/probes/in1-look.mjs <build>/out <out dir> 844x390|1920x1080 [place,wait,miss,soon,over]   how it looks (time stepped by the game's own clock, so the strips are exact)
//   VL_CHIP=intel node tools/probes/in1-look.mjs <build>/out <out dir> 844x390 logic                              does the waiting come by itself, in real time
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const [root, out, size = '844x390', todo = 'place,wait,miss,soon,over'] = process.argv.slice(2), DO = todo.split(','); mkdirSync(out, { recursive: true });
const back = await takeLock('in1'); let g;
// his say line opens by itself for one who says nothing, and the walk's letters are then written into it (found in the runs of 22:22 and 22:25): Escape first, and again if it opened on the way
const shut = async g => { if (await g.ev(() => !!window.__vlDream?.line?.isOpen)) { await g.page.keyboard.press('Escape'); await g.wait(400); } };
const go = async (g, x, z, max) => { for (let i = 0; i < 3; i++) { await shut(g); if (await g.goTo(x, z, max)) return true; } console.log('NEVER THERE', x, z); return false; };
const boxes = async () => {
  // the plain boxes (the board of 23 Dec): what stands for the boat and the heron as the way opens, and 25 s after their models are in; `pool: 0` is the old maker, then the
  // living pool; both with the four models held back 12 s, as on a slow line
  if (DO.includes('boxes')) for (const [name, extra] of DO.includes('old') ? [['old', { pool: 0 }], ['new', {}]] : [['new', {}]]) {
    const b = await openGame({ root, out: `${out}/boxes-${name}`, size, query: { film: 0, pf3: 'inward', ...extra }, prep: async page => { await page.route(u => /props\/(made\/(boat|bird)|life\/(boat|heron))\.glb/.test(u.pathname), async r => { await new Promise(s => setTimeout(s, 12000)); await r.fallback().catch(() => {}); }); } });
    const look = () => b.ev(() => Object.fromEntries(['boat', 'heron'].map(id => { const S = window.__vlPlay.inward.srcs.find(x => x.s.id === id), m = []; S.obj.traverse(o => { if (o.isMesh) m.push(o.geometry.type + (o.geometry.type === 'BoxGeometry' ? ' ' + Object.values(o.geometry.parameters).slice(0, 3).map(v => +v.toFixed(2)).join('x') + ' #' + (o.material.color?.getHexString() ?? '') : ' ' + (o.name || o.geometry.attributes.position.count))); }); return [id, m]; })));
    await b.until('the way is on', () => window.__vlPlay.inward?.active, 90000); b.log(name, 'as the way opens', await look()); await b.wait(25000); b.log(name, '25 s later', await look());
    if (!process.env.VL_CHIP) { await go(b, 2.5, -26.4); await b.still('boxes-' + name); } await b.close(); }
};
try {
  if (todo !== 'boxes') {
  g = await openGame({ root, out, size, query: { film: 0, pf3: 'inward' } }); const { ev, log, page, wait } = g;
  const st = () => ev(() => { const L = window.__vlPlay.inward.life?.state; return L && { act: L.act, still: +L.still.toFixed(1), fish: [+L.fish.x.toFixed(2), +L.fish.z.toFixed(2), L.fish.leaping ? 'LEAP' : L.fish.staying ? 'stays' : 'swims'], heron: `${L.heron.clip} ${L.heron.t.toFixed(1)} yaw ${L.heron.yaw.toFixed(2)}`, fisher: L.fisher.clip + ' dip ' + L.fisher.dip.toFixed(2), soon: L.soon.said, log: L.log }; });
  await g.until('the way is on', () => window.__vlPlay.inward?.active && window.__arcade.snapshot().position[2] < -15, 90000);
  await g.until('the models are in', () => { const s = window.__vlPlay.inward.life.state; return ['heron', 'life/boat', 'life/rod', 'way/seal-lodge', 'made/fish', 'made/tree'].every(n => s.ready[n] || s.failed.includes(n)); }, 90000);
  log('models', await ev(() => { const s = window.__vlPlay.inward.life.state; return { ready: s.ready, failed: s.failed }; }));
  if (DO.includes('logic')) {
    await go(g, 2.5, -26.6); log('he stands still', await st());
    for (const [n, act] of [['nibble', 'nibble'], ['strike', 'strike'], ['visit', 'visit']]) { const ok = await g.until('the water did: ' + n, a => window.__vlPlay.inward.life.state.log.some(x => x.act === a), 150000, act); log(ok ? 'CAME' : 'DID NOT COME', n, await st()); }
    await g.until('the fish is beside him', () => window.__vlPlay.inward.life.state.fish.staying, 30000); log('visit', await st());
    log('the puzzle has not changed', await ev(() => ({ words: window.__vlPlay.inward.words, opened: window.__vlPlay.inward.opened })));
    await go(g, 4.6, -28); log('he moved', await st());
    await g.touchWord('heron'); await g.until('a word is offered', () => window.__vlPlay.inward.ghosts.length > 0 && !window.__vlPlay.inward.busy, 30000); await g.sayGhost('night'); log('a word that misses', await g.until('the fish leaps for it', () => window.__vlPlay.inward.life.state.fish.leaping, 15000));
    await go(g, -1.6, -31.5); await go(g, 2.5, -37, 20000); await go(g, 2.5, -41.6, 20000); log('too soon', await g.until('somebody answers', () => window.__vlPlay.inward.life.state.soon.said > 0, 30000), await st());
  } else {
    let n = 0; const pic = async name => { await shut(g); await ev(() => { window.__arcade.draw(); window.__arcade.draw(); }); await wait(120); await page.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.png` }); log('pic', name, await st()); };
    const sim = (s, o) => ev(([s, o]) => window.__arcade.simulate(s, o ?? {}), [s, o]), lens = (a, b) => ev(([a, b]) => a ? window.__arcade.frame(a, b) : window.__arcade.frame(null), [a, b]);
    const pose = (x, z, yaw = 0) => ev(([x, z, y]) => { const A = window.__arcade; A.frame(null); A.pose(x, z, y, .2, 3.4, y); }, [x, z, yaw]);
    await ev(() => window.__arcade.hold(true)); await sim(3);
    if (DO.includes('place')) {
      await pic('approach'); await sim(4, { walkTo: [2.5, -26.4] }); await sim(1.5); await pic('arrive');
      for (const [name, a, b] of [['wide', [2.5, 2.3, -24.6], [2.5, .5, -32.6]], ['low', [.2, .8, -28.2], [3.2, .8, -32.4]], ['heron', [2.5, 1, -31.3], [3.95, .82, -33.05]], ['fisher', [3.4, 1.05, -28.4], [4.7, .9, -31.1]], ['hand', [4.0, 1.15, -30.1], [5.05, .95, -31.0]], ['boat', [2.5, .85, -31.2], [.9, .5, -32.6]], ['lily', [2.1, .8, -28.9], [1.2, .15, -30.1]], ['above', [2.5, 10.5, -29.4], [2.5, 0, -31.7]], ['tree', [4.6, 2, -26.8], [-1, 1.6, -34]]]) { await lens(a, b); await sim(.4); await pic(name); }
      await pose(2.7, -35.9); await sim(1); await pic('pl1d5-from-here'); await pose(2.7, -35.9, Math.PI); await sim(1); await pic('pl1d5-looking-back');
    }
    if (DO.includes('wait')) {
      await pose(2.5, -26.6); await sim(1); const act = a => ev(a => window.__vlPlay.inward.life.act(a), a);
      const run = async (a, cam, pred, times) => { await lens(...cam); log('act', a, await act(a)); let ok = false; for (let i = 0; i < 120 && !ok; i++) { await sim(.1); ok = await ev(pred); } log(ok ? 'reached' : 'NOT REACHED', a, await st()); let t = 0; for (const x of times) { await sim(x - t); t = x; await pic(`${a}-${x}`); } };
      await run('nibble', [[2.2, 1.25, -28.4], [4.1, .7, -31.2]], () => window.__vlPlay.inward.life.state.fish.staying, [.6, 1.6, 3.1, 3.7, 4.6]); await sim(9);
      await run('strike', [[1.7, 1.05, -30.3], [3.55, .75, -32.9]], () => window.__vlPlay.inward.life.state.heron.clip === 'Fish', [1.2, 2.2, 2.4, 2.9, 3.1, 3.3, 3.6, 6.2]); await lens(); await sim(.6); await pic('strike-from-him'); await sim(5);
      await run('visit', [null], () => window.__vlPlay.inward.life.state.fish.staying, [.5, 2.5]);
    }
    if (DO.includes('soon')) { await pose(2.5, -39.6); await sim(.5); await sim(2, { walkTo: [2.5, -41.6] }); await pic('soon-arrive'); await sim(1.6); await pic('soon-answer'); await lens([2.6, 1.5, -41.2], [5.3, .9, -43.8]); await sim(.5); await pic('sleeper');
      await lens([2.5, 1.9, -40.2], [-.6, 1.9, -47]); await sim(.3); await pic('lodge-approach'); await lens([1.2, 1.5, -44.1], [-1.3, 1.3, -46.6]); await sim(.3); await pic('lodge-door'); await lens(); }
    if (DO.includes('miss') || DO.includes('over')) {
      const touch = async id => { await ev(id => window.__vlPlay.inward.touch(id), id); await sim(3.4); }, say = w => ev(w => window.__vlPlay.inward.sayGhost(w), w), ring = async l => log(l, await ev(() => { const I = window.__vlPlay.inward; return { ring: I.ghosts.map(x => x.word + ' ' + x.count + (x.usable ? '' : '?')).join('  '), words: I.words.join(' '), opened: I.opened }; }));
      await pose(2.7, -27); await sim(1.5);
      if (DO.includes('miss')) { await touch('heron'); await ring('after the heron'); log('say night', await say('night')); for (let i = 0; i < 9; i++) { await sim(.22); await pic(`miss-${i}`); } await sim(4); }
      if (DO.includes('over')) { await touch('lily'); await ring('lily'); await pic('lily-two-ghosts'); await say('frog'); await sim(1.4); await pic('lock1'); await sim(1.5); await touch('boat'); await touch('reed'); await ring('reed'); await pic('home-two-ghosts'); await say('home'); await sim(3);
        await touch('fisher'); await touch('frog'); await ring('night leads'); await pic('night-leads'); await touch('fisher'); await touch('frog'); await ring('dawn leads'); await pic('dawn-leads'); if (!DO.includes('miss')) { await say('dawn'); await sim(2); await pic('solved'); } }
    }
  }
  }
  if (DO.includes('boxes')) { await g?.close(); g = null; await boxes(); }   // (last: a browser that does not start costs only this part)
} catch (e) { console.log('FAILED', e.stack); process.exitCode = 1; } finally { await g?.close(); back(); }
