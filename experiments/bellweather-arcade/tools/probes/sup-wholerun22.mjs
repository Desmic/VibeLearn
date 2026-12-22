// Task PL4 round 2: the round-2 watch (from pl4-run.mjs). One natural run at true speed, from the first word to the lab's two lines, recorded by the harness.
// Only player moves after the start: lines said (the say line), walking by tapping the ground (walkTo with no time skipped),
// touching a thing (inward.touch, what a tap on it does), saying a ghost (sayGhost, what a tap on it does). No beat or test switch.
//   VL_RTX_OFFLINE=1 VL_QUALITY=high VL_VIDEO=quality/pl4/video node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --script tools/probes/pl4-run.mjs
export default async (h, page) => {
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1);
  const wait = ms => page.waitForTimeout(ms);
  let shotN = 0; const shot = async n => { const f = `quality/sup/run22-${process.env.SUP_SIZE||"844"}/s-${String(++shotN).padStart(2, '0')}-${n}.png`; await page.screenshot({ path: f }); console.log(ts(), 'shot', f); };
  const say = async t => { console.log(ts(), 'say', t); await page.evaluate(t => window.__vlDream.send(t), t); };
  // walking as a player does: the stick (w/a/s/d), relative to where the camera looks, in short presses, through waypoints
  const steer = async (x, z) => {
    const s = await page.evaluate(() => { const a = window.__arcade.snapshot(); return { p: a.position, c: a.camera }; });
    let fx = s.p[0] - s.c[0], fz = s.p[2] - s.c[2]; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    const rx = -fz, rz = fx; let dx = x - s.p[0], dz = z - s.p[2]; const d = Math.hypot(dx, dz); if (d < .5) return 0; dx /= d; dz /= d;
    const f = dx * fx + dz * fz, r = dx * rx + dz * rz, ks = [];
    if (f > .38) ks.push('w'); else if (f < -.38) ks.push('s');
    if (r > .38) ks.push('d'); else if (r < -.38) ks.push('a');
    for (const k of ks) await page.keyboard.down(k); await wait(d > 2 ? 260 : 130); for (const k of ks) await page.keyboard.up(k);
    return d;
  };
  const goUntil = async (x, z, max = 14000) => { const t0 = Date.now(); let last = 99, still = 0;
    while (Date.now() - t0 < max) { const d = await steer(x, z); if (d < .6) return true; if (Math.abs(last - d) < .02) { if (++still > 12) break; } else if (d > last + .4 && still > 3) break; else still = 0; last = d; }
    console.log(ts(), 'NOT THERE', x, z); return false; };
  const go = async (x, z, ms) => { await goUntil(x, z, ms || 14000); };
  const st = async l => console.log(ts(), l, JSON.stringify(await page.evaluate(() => { const r = window.__vlRun, p = window.__vlPlay, a = window.__arcade.snapshot(); return { run: r?.phase, step: r?.step, caught: r?.caught, phase: p?.phase, problems: p?.problems?.map?.(x => x.id + (x.solved ? '+' : '-')), met: p?.met?.length, zip: a.position.map(v => +v.toFixed(1)), pages: p?.pagesOn, inward: p?.inward ? { open: p.inward.open, opened: p.inward.opened, words: p.inward.words } : null, seal: p?.seal?.state }; })));
  const until = async (label, f, max = 60000) => { for (let t = 0; t < max; t += 500) { if (await page.evaluate(f)) { await st(label); return true; } await wait(500); } await st('TIMEOUT ' + label); return false; };
  const touch = async id => { console.log(ts(), 'touch', id, 'from', JSON.stringify(await page.evaluate(() => window.__arcade.snapshot().position.map(v => +v.toFixed(1))))); await page.evaluate(id => window.__vlPlay.inward.touch(id), id); };
  const sayG = async w => { console.log(ts(), 'say ghost', w, await page.evaluate(w => window.__vlPlay.inward.sayGhost(w), w)); };
  if (!(await page.evaluate(() => !!window.__vlPlay && !!window.__vlRun))) { console.log('NO PLAY OR RUN'); return; }
  { const filmOn = await page.evaluate(() => !!window.__vlFilm?.playing);
    console.log(ts(), 'film playing', filmOn);
    if (filmOn) { let k = 0; for (let i = 0; i < 240; i++) { if (i % 10 === 0 && k < 9) await shot('film' + (k++)); const p = await page.evaluate(() => window.__vlFilm?.playing); if (!p) break; await wait(500); }
      // the hand-over: two frames 0.1 s apart either side of it
      await shot('handover-a'); await wait(120); await shot('handover-b'); await wait(1200); await shot('handover-c'); } }
  await wait(2500); await st('start');
  // the play: things made, the page comes loose, a bird fetches it
  await say('a red kite'); await wait(1800); await shot('first-kite'); await wait(1700); await say('bigger'); await wait(3000);
  await say('lantern'); await wait(2500); await say('many'); await wait(4000);
  await until('page loose', () => window.__vlPlay.page.state === 'loose' || window.__vlRun.caught, 20000);
  await shot('page-loose'); await say('bird'); await until('caught', () => window.__vlRun.caught, 25000);
  await wait(2500);
  // he starts the next making: the line opens, a letter typed
  await page.evaluate(() => window.__vlPlay.openLine()); await wait(400); await page.keyboard.type('a cl', { delay: 160 });
  await until('scene', () => window.__vlRun.phase === 'scene', 15000);
  { await wait(1600); const ft = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(); const f = n => { a.push(n - l); l = n; if (a.length < 240) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); }));
    const s = ft.slice(5).sort((a, b) => a - b), q = p => s[Math.floor(p * (s.length - 1))].toFixed(1); console.log(ts(), 'FRAMES at his arrival: median', q(.5), 'p90', q(.9), 'p99', q(.99), 'n', s.length); }
  for (const [n, at] of [['low', 3], ['him', 6.4], ['faces', 10], ['dome', 27.5], ['drain', 33], ['refuse', 36.5], ['give', 39.4], ['give2', 41.2], ['fall', 43.2], ['out', 45.6], ['gone', 49]]) {
    const now = await page.evaluate(() => window.__vlRun.t ?? null); if (now !== null) await wait(Math.max(0, (at - now) * 1000)); else await wait(2000); await shot('scene-' + n); }
  await until('after', () => window.__vlRun.phase === 'after', 90000);
  await wait(3000); await st('control back'); await shot('control-back');
  // words back: letters for a word he lacks, the page at his feet, the signs, the gardener
  await say('bridge'); await wait(3500); await shot('blocks');
  { const b = await page.evaluate(() => { const z = window.__arcade.snapshot().position; let best = null, bd = 99; for (const x of window.__vlPlay.blocks ?? []) { const d = Math.hypot(x[1] - z[0], x[3] - z[2]); if (x[2] < 1.2 && d < bd) { bd = d; best = [x[1], x[3]]; } } return best; });
    console.log(ts(), 'block to step on', JSON.stringify(b));
    if (b) { const z0 = await page.evaluate(() => window.__arcade.snapshot().position); const dx = z0[0] - b[0], dz = z0[2] - b[1], dl = Math.hypot(dx, dz) || 1; await goUntil(b[0] + dx / dl * 1.1, b[1] + dz / dl * 1.1, 6000); for (let i = 0; i < 16; i++) { await steer(b[0], b[1]); const y = await page.evaluate(() => window.__arcade.snapshot().position[1]); if (y > .3) { console.log(ts(), 'ON BLOCK y', y.toFixed(2)); break; } }
      await page.keyboard.down('w'); await wait(500); await page.keyboard.up('w'); await shot('block-step'); await wait(150); await shot('block-step2'); await st('block'); } }
  { const pg = await page.evaluate(() => window.__vlPlay.page.ground); console.log(ts(), 'ground page', JSON.stringify(pg)); if (pg) await goUntil(pg[0], pg[2], 8000); } for (let i = 0; i < 40; i++) { if (await page.evaluate(() => window.__vlPlay.page.state === 'read')) break; if (pg) await steer(pg[0], pg[2]); await wait(150); } await wait(500); await shot('page-word1'); await wait(800); await shot('page-word2'); await wait(1200); await st('page'); await shot('page-read');
  await say('kite'); await wait(3500);
  await goUntil(-2.6, 6.0); await wait(1500); await say('long kite'); await wait(3500);
  await goUntil(3.6, 3.0); await wait(7500); await st('gardener');
  await goUntil(1.7, -2.6); await wait(1200); await say('bell'); await wait(4500); await st('dark?'); await shot('dark');
  await goUntil(3.0, -3.0); await wait(1500);
  await goUntil(2.3, -6.5); await goUntil(2.5, -9.6); await wait(1200); await say('bird'); await wait(5500); await st('door?'); await shot('door');
  await goUntil(2.5, -11.3); await wait(1200); await say('bridge'); for (let i = 0; i < 5; i++) { await wait(1300); await shot('crossing' + i); } await until('crossed', () => !!window.__vlPlay.inward.active, 20000);
  await wait(2500); await shot('crossed');
  // the way to the water, marked by her pages
  await goUntil(2.5, -20.4); await goUntil(2.5, -26.4); await wait(2500); await st('rim'); await shot('rim');
  await goUntil(1.2, -28.2); await wait(1500); await touch('lily'); await wait(3500); await sayG('frog'); await wait(1500); await shot('lock1'); await wait(1000);
  // round the rim (a player walks round the water, not through it)
  await goUntil(-.6, -29.6); await goUntil(-1.1, -31.8); await shot('pool-walk-lean'); await touch('boat'); await wait(3200); await goUntil(-.5, -33.9); await touch('reed'); await wait(3200); await sayG('home'); await wait(2500);
  await goUntil(1.6, -35.4); await goUntil(4.4, -34.8); await goUntil(5.9, -32.6); await goUntil(5.9, -30.4); await touch('fisher'); await wait(3200); await goUntil(4.4, -28.6); await touch('frog'); await wait(3200); await sayG('dawn');
  await wait(1200); await shot('pool-lean'); await until('pool solved', () => window.__vlPlay.inward.solved, 8000); await shot('lock3'); await wait(4000);
  // the seal
  await goUntil(5.9, -30.4); await goUntil(5.7, -33.6); await goUntil(3.6, -35.6); await goUntil(2.5, -37.2); await goUntil(2.5, -41.4); await wait(1000);
  const S = () => page.evaluate(() => { const s = window.__vlPlay.seal; return { state: s.state, last: s.duel?.last ?? null, said: s.duel?.said ?? 0 }; });
  const sUntil = async (f, max = 30000) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await wait(300); } console.log(ts(), 'seal TIMEOUT'); return S(); };
  await shot('seal-approach');
  // lost on purpose: no answer to three threats in a row
  { const lost = await (async () => { for (let t = 0; t < 70000; t += 500) { const s = await S(); if (s.state === 'lost') return true; await wait(500); } return false; })(); await st('LOST? ' + lost); await wait(2400); await shot('seal-setback');
    const ly = await page.evaluate(() => { const w = window.__vlPlay.seal.lying ?? []; return w.map((x, i) => [x, 2.5 + (i - (w.length - 1) / 2) * 1.1, -39.3]); }); console.log(ts(), 'lying', JSON.stringify(ly));
    for (const l of ly ?? []) { await goUntil(l[1], l[2], 6000); await wait(600); await shot('seal-pick-' + l[0]); } await wait(800); await shot('seal-gotback');
    console.log(ts(), 'after walk-over: lying', JSON.stringify(await page.evaluate(() => window.__vlPlay.seal.lying?.length)), 'met', JSON.stringify(await page.evaluate(() => [...(window.__vlPlay.met ?? [])])));
    await goUntil(2.5, -41.4); await wait(1000); }
  await sUntil(s => s.state === 'exchange' && s.said >= 1); await shot('seal-e1'); await goUntil(.6, -44.6, 5000); await touch('door');
  await sUntil(s => s.state !== 'exchange'); await st('E1');
  await goUntil(4.6, -43.8, 5000);
  await sUntil(s => s.state === 'exchange'); await touch('sleeper');
  await sUntil(s => s.last === 'will' || s.state !== 'exchange'); await sayG('rest');
  await sUntil(s => s.state !== 'exchange', 5000); await st('E2');
  await goUntil(.6, -44.6, 5000);
  await sUntil(s => s.state === 'exchange'); await touch('door'); await wait(2600); await touch('door');
  await sUntil(s => s.state !== 'exchange'); await st('E3'); await wait(400); await shot('e3-held');
  await until('seal open', () => window.__vlPlay.seal.state === 'won', 15000); await wait(5000); await shot('seal-sinking'); await wait(2000);
  // the way on, the Gate, the lab
  await goUntil(2.5, -49.4, 9000); await shot('beyond'); await goUntil(2.5, -54, 9000); await goUntil(2.5, -56, 9000);
  await until('gate', () => window.__vlRun.phase === 'gate', 25000); await wait(2500); await shot('gate');
  await wait(6000); await shot('gate-asked'); await until('end', () => window.__vlRun.phase === 'end', 40000); for (let i = 0; i < 6; i++) { await wait(3000); await shot('lab-shot' + i); } await until('lab done', () => window.__vlRun.labDone, 60000);
  await wait(3000); await shot('lab'); await wait(6000); await st('lab'); await shot('lab2');
  console.log('RUN SECONDS', ts());
};
