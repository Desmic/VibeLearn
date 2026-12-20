// Task PL4: the pool by reading (2-3 moves a lock), a wrong move, then the seal, its loss path once, and the way on
// (pf2look.mjs --script tools/probes/pl4-pool.mjs --extra "&pf3=inward")
export default async (h, page, arg) => {
  const O = 'quality/pl4', P = arg('prefix', 'p1');
  const shot = async n => { await page.screenshot({ path: `${O}/${P}-${n}.png` }); console.log('shot', n); };
  const sim = (s, o) => page.evaluate(([s, o]) => window.__arcade.simulate(s, o), [s, o ?? {}]);
  const st = async l => console.log(l, JSON.stringify(await page.evaluate(() => { const I = window.__vlPlay.inward, a = window.__arcade.snapshot(); return { open: I.open, opened: I.opened, solved: I.solved, words: I.words, ghosts: I.ghosts.map(g => g.word + g.count + (g.usable ? '' : '?')), zip: a.position.map(v => +v.toFixed(2)), shot: a.shot, run: window.__vlRun?.phase ?? null, cam: a.camera?.map?.(v => +v.toFixed(1)) }; })));
  const S = () => page.evaluate(() => { const s = window.__vlPlay.seal, I = window.__vlPlay.inward; return { state: s.state, ex: s.exchange, losses: s.losses, last: s.duel?.last ?? null, said: s.duel?.said ?? 0, out: s.duel?.outcome ?? null, taken: s.taken, lying: s.lying, air: I.words, mine: I.ghosts.map(g => g.word + (g.usable ? '' : '?')), run: window.__vlRun?.phase ?? null }; });
  const sst = async l => console.log(l, JSON.stringify(await S()));
  const until = async (f, max = 30) => { for (let t = 0; t < max; t += .5) { const s = await S(); if (f(s)) return s; await sim(.5); } console.log('TIMEOUT'); return S(); };
  const walk = async (x, z, s = 4) => sim(s, { walkTo: [x, z] });
  const touch = async (id, wait = 2.6) => { await page.evaluate(id => window.__vlPlay.inward.touch(id), id); await sim(wait); };
  const sayG = async w => { console.log('say', w, await page.evaluate(w => window.__vlPlay.inward.sayGhost(w), w)); await sim(1.4); };
  await sim(3); await st('start');
  await walk(2.5, -26.6, 5); await sim(1.5); await st('rim'); await shot('a-rim');
  // lock 1: hear the lily, say frog
  await walk(1.2, -28.2, 3); await sim(.3); await shot('b-lily-preview'); await touch('lily'); await st('lily'); await shot('c-lily-heard');
  await sayG('frog'); await st('lock1'); await shot('d-lock1');
  // lock 2, a wrong move first: the boat, then the heron, then the reed (home falls off)
  await walk(1.4, -33.6, 4); await touch('boat'); await st('boat'); await shot('e-boat');
  await walk(4.2, -34.6, 3); await touch('heron'); await st('heron between'); await shot('f-heron-between');
  await walk(.4, -34.2, 3); await touch('reed'); await st('reed'); await shot('g-reed-home-faded');
  await walk(1.4, -33.6, 3); await touch('boat'); await walk(.4, -34.2, 2); await touch('reed'); await st('boat reed'); await shot('h-home-ghost');
  await sayG('home'); await st('lock2'); await shot('i-lock2');
  // lock 3: the fisher, then the frog
  await walk(4.6, -31.4, 4); await touch('fisher'); await st('fisher'); await shot('j-fisher');
  // (the heron between boat and reed taught it 'at night' twice: the fisher must be heard more often than that)
  await touch('fisher', 3.2); await touch('fisher', 3.2); await st('fisher x3');
  await walk(4.0, -29.2, 3); await touch('frog'); await st('frog'); await shot('k-dawn-ghost');
  await sayG('dawn'); await sim(2.5); await st('lock3'); await shot('l-ghosts');
  const ft = await page.evaluate(async () => { const ts = []; let last = performance.now(); for (let i = 0; i < 90; i++) { await new Promise(r => requestAnimationFrame(r)); const n = performance.now(); ts.push(n - last); last = n; } ts.sort((a, b) => a - b); return { median: ts[45].toFixed(2), p95: ts[85].toFixed(2) }; });
  console.log('frame time at the pool', JSON.stringify(ft));
  await sim(3);
  // the seal
  await walk(2.5, -37.2, 4); await walk(2.5, -41.4, 4); await sim(1); await sst('near seal'); await shot('m-seal-meet');
  await until(s => s.state === 'exchange' && s.said >= 1); await sst('E1'); await shot('n-e1');
  await until(s => s.state !== 'exchange'); await sst('E1 lost'); await sim(.8); await shot('o-e1-lost');
  await walk(.6, -44.6, 3);
  await until(s => s.state === 'exchange' && s.said >= 1); await touch('door', .6); await shot('p-door');
  await until(s => s.state !== 'exchange'); await sst('E1 result'); await sim(.5); await shot('q-e1-won');
  await walk(4.6, -43.8, 3);
  await until(s => s.state === 'exchange'); await touch('sleeper', .2); await sst('E2 sleeper');
  await until(s => s.last === 'will' || s.state !== 'exchange'); await sst('E2 will'); await shot('r-e2-will');
  await sayG('rest'); await sst('E2 rest'); await shot('s-e2-rest');
  await until(s => s.state !== 'exchange', 4); await sim(1);
  await walk(.6, -44.6, 3);
  await until(s => s.state === 'exchange'); await touch('door'); await touch('door', .2); await sst('E3 door x2');
  await until(s => s.state !== 'exchange'); await sst('E3 result'); await sim(.6); await shot('t-e3');
  await sim(4); await shot('u-sinking'); await sim(4); await sst('end'); await shot('v-open');
  await walk(2.5, -50.5, 6); await sst('beyond'); await shot('w-beyond');
};
