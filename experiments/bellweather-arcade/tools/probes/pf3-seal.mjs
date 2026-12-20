// Task PF3 part 4: the seal (run through pf2look.mjs --script --extra "&pf3=seal")
export default async (h, page, arg) => {
  const O = 'quality/pf3', P = arg('prefix', 'p4');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  const S = () => page.evaluate(() => { const s = window.__vlPlay.seal, I = window.__vlPlay.inward; return { state: s.state, ex: s.exchange, losses: s.losses, last: s.duel?.last ?? null, said: s.duel?.said ?? 0, out: s.duel?.outcome ?? null, sealGhosts: s.ghosts(), taken: s.taken, lying: s.lying, air: I.words, mine: I.ghosts.map(g => g.word + (g.usable ? '' : '?')) }; });
  const st = async l => console.log(l, JSON.stringify(await S()));
  const until = async (f, max = 30) => { for (let t = 0; t < max; t += .5) { const s = await S(); if (f(s)) return s; await sim(.5); } console.log('TIMEOUT'); return S(); };
  const touch = async id => { await page.evaluate(id => window.__vlPlay.inward.touch(id), id); };
  const say = async w => console.log('say', w, await page.evaluate(w => window.__vlPlay.inward.sayGhost(w), w));
  await sim(2.5); await shot('a-approach');
  await sim(4, { walkTo: [2.5, -38.4] }); await st('near'); await sim(1.5); await shot('b-meet');
  await until(s => s.state === 'exchange' && s.said >= 1); await st('E1 the'); await shot('c-e1-the');
  // lose E1 once: just wait
  await until(s => s.state !== 'exchange'); await st('E1 lost'); await sim(.8); await shot('d-e1-lost');
  await sim(2.5, { walkTo: [.4, -40.0] });
  await until(s => s.state === 'exchange' && s.said >= 1); await st('E1 again'); await touch('door'); await sim(.6); await shot('e-door');
  await until(s => s.state !== 'exchange'); await st('E1 result'); await sim(1); await shot('f-e1-won');
  await sim(2.5, { walkTo: [4.4, -39.8] });
  await until(s => s.state === 'exchange'); await touch('sleeper'); await st('E2 sleeper'); await shot('g-e2-sleeper');
  await until(s => s.last === 'will' || s.state !== 'exchange'); await st('E2 will'); await shot('h-e2-will');
  await say('rest'); await sim(.6); await st('E2 said rest'); await shot('i-e2-rest');
  await until(s => s.state !== 'exchange', 4); await sim(1);
  await sim(2.5, { walkTo: [.4, -40.0] });
  await until(s => s.state === 'exchange'); await touch('door'); await sim(2.6); await touch('door'); await st('E3 door x2'); await shot('j-e3-door');
  await until(s => s.state !== 'exchange'); await st('E3 result'); await sim(1.2); await shot('k-e3');
  await sim(7); await st('end'); await shot('l-open');
  await sim(5, { walkTo: [2.5, -46.5] }); await st('beyond'); await shot('m-beyond');
  const ft = await page.evaluate(async () => { const ts = []; let last = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(r => requestAnimationFrame(r)); const n = performance.now(); ts.push(n - last); last = n; } ts.sort((a, b) => a - b); return { median: ts[45].toFixed(2), p95: ts[85].toFixed(2) }; });
  console.log('frame time', JSON.stringify(ft));
};
