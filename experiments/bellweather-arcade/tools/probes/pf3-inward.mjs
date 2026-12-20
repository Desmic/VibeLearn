// Task PF3 parts 1-3: the quiet place by the water, the ring, the three locks (run through pf2look.mjs --script --extra "&pf3=inward")
export default async (h, page, arg) => {
  const O = 'quality/pf3', P = arg('prefix', 'p1');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  const st = async l => console.log(l, JSON.stringify(await page.evaluate(() => { const I = window.__vlPlay.inward; return { open: I.open, opened: I.opened, solved: I.solved, words: I.words, ghosts: I.ghosts.map(g => g.word + g.count + (g.usable ? '' : '?')), zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)), on: window.__vlPlay.ghostsOn }; })));
  const walk = async (x, z, s = 4) => sim(s, { walkTo: [x, z] });
  const touch = async id => { await page.evaluate(id => window.__vlPlay.inward.touch(id), id); await sim(2.6); };
  const sayG = async w => { console.log('say', w, await page.evaluate(w => window.__vlPlay.inward.sayGhost(w), w)); await sim(1.4); };
  await sim(3); await st('start'); await shot('a-path');
  await walk(2.5, -25.6, 5); await sim(1.5); await st('rim'); await shot('b-ring-open');
  await walk(4.3, -26.9, 3); await touch('frog'); await st('frog'); await shot('c-frog-heard');
  await sayG('frog'); await sim(1); await st('lock1'); await shot('d-lock1');
  // the wrong order first: the heron, then the boat
  await walk(3.6, -31.6, 4); await touch('heron'); await st('heron first'); await shot('e-heron-first');
  await walk(.4, -30.3, 4); await touch('boat'); await st('then boat'); await shot('f-boat-after');
  await walk(3.6, -31.6, 4); await touch('heron'); await st('heron again'); await shot('g-home-ghost');
  await sayG('home'); await sim(1); await st('lock2'); await shot('h-lock2');
  await walk(4.5, -29.8, 3); await touch('fisher'); await st('fisher1'); await shot('i-fisher1');
  await touch('fisher'); await st('fisher2'); await shot('j-dawn-ghost');
  await sayG('dawn'); await sim(2.5); await st('lock3'); await shot('k-ghosts-power');
  await sim(4); await st('after'); await shot('l-after');
  const ft = await page.evaluate(async () => { const ts = []; let last = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(r => requestAnimationFrame(r)); const n = performance.now(); ts.push(n - last); last = n; } ts.sort((a, b) => a - b); return { median: ts[45].toFixed(2), p95: ts[85].toFixed(2) }; });
  console.log('frame time (after)', JSON.stringify(ft));
};
