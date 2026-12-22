// Task FX1 (from sup-wholerun22.mjs): one natural run of the whole level at true speed, from the first word to the lab's lines.
// What run22's script did not know, played here as a player does: (1) Mira's page comes loose after 60 s of real play and the
// Warden comes after 90 s (PLAY_PAGE.loose, FIRST_RUN.come), so it plays on until then; (2) at the end of his scene the shell
// closes over the court (src/city/trap-place.ts): it looks at the bells, and makes a bell at the thin place where the page lies.
// A touch counts only within a tap's reach, a ghost only on the open ring; walking follows a path over the walkable ground.
//   SUP_SIZE=844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir> --script tools/probes/fx1-wholerun23.mjs
//   FX1_FROM=scene with --extra "&film=0&run=warden" starts at the Warden's scene.
export default async (h, page) => {
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1);
  const wait = ms => page.waitForTimeout(ms);
  let shotN = 0; const shot = async n => { const f = `quality/sup/run23-${process.env.SUP_SIZE||"844"}/s-${String(++shotN).padStart(2, '0')}-${n}.png`; await page.screenshot({ path: f }); console.log(ts(), 'shot', f); };
  const say = async t => { console.log(ts(), 'say', t); await page.evaluate(t => window.__vlDream.send(t), t); };
  // walking as a player does: the stick (w/a/s/d), relative to where the camera looks, in short presses, through waypoints
  const steer = async (x, z) => {
    const s = await page.evaluate(() => { const a = window.__arcade.snapshot(); return { p: a.position, c: a.camera }; });
    let fx = s.p[0] - s.c[0], fz = s.p[2] - s.c[2]; const fl = Math.hypot(fx, fz) || 1; fx /= fl; fz /= fl;
    const rx = -fz, rz = fx; let dx = x - s.p[0], dz = z - s.p[2]; const d = Math.hypot(dx, dz); if (d < .5) return d; dx /= d; dz /= d;
    const f = dx * fx + dz * fz, r = dx * rx + dz * rz, ks = [];
    if (f > .38) ks.push('w'); else if (f < -.38) ks.push('s');
    if (r > .38) ks.push('d'); else if (r < -.38) ks.push('a');
    for (const k of ks) await page.keyboard.down(k); await wait(d > 2 ? 260 : 130); for (const k of ks) await page.keyboard.up(k);
    return d;
  };
  const pathTo = (x, z) => page.evaluate(([tx, tz]) => { const W = window.__arcade.walkable, p = window.__arcade.snapshot().position, C = .3;
    const x0 = Math.min(p[0], tx) - 5, z0 = Math.min(p[2], tz) - 5, nx = Math.ceil((Math.abs(tx - p[0]) + 10) / C), nz = Math.ceil((Math.abs(tz - p[2]) + 10) / C);
    if (nx * nz > 160000) return null;
    const id = (i, j) => j * nx + i, ci = v => Math.round((v - x0) / C), cj = v => Math.round((v - z0) / C);
    const ok = new Uint8Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) ok[id(i, j)] = W(x0 + i * C, z0 + j * C) ? 1 : 0;
    const s = id(ci(p[0]), cj(p[2])), g = id(ci(tx), cj(tz)), prev = new Int32Array(nx * nz).fill(-1), q = [s]; prev[s] = s; ok[s] = 1;
    let best = s, bd = 1e9;
    for (let h = 0; h < q.length; h++) { const c = q[h], i = c % nx, j = (c - i) / nx, d = Math.hypot(i - ci(tx), j - cj(tz)); if (d < bd) { bd = d; best = c; } if (c === g) break;
      for (const [di, dj] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]]) { const a = i + di, b = j + dj; if (a < 0 || b < 0 || a >= nx || b >= nz) continue; const k = id(a, b); if (ok[k] && prev[k] < 0 && (!di || !dj || (ok[id(i + di, j)] && ok[id(i, j + dj)]))) { prev[k] = c; q.push(k); } } }
    const pts = []; for (let c = best; c !== s; c = prev[c]) { const i = c % nx; pts.push([x0 + i * C, z0 + ((c - i) / nx) * C]); } pts.reverse();
    const out = []; for (let k = 1; k < pts.length; k += 2) out.push(pts[k]); if (pts.length) out.push(pts[pts.length - 1]); return { pts: out, reach: bd * C }; }, [x, z]);
  const goUntil = async (x, z, max = 14000) => { const t0 = Date.now(); const P = await pathTo(x, z);
    if (P && P.pts.length > 1) for (const [wx, wz] of P.pts.slice(0, -1)) { let last = 99, still = 0, side = 0; while (Date.now() - t0 < max) { const d = await steer(wx, wz); if (d < .5) break; if (Math.abs(last - d) < .02) { if (++still > 5) { if (side > 3) break; const k = side++ % 2 ? 'a' : 'd'; await page.keyboard.down(k); await wait(350); await page.keyboard.up(k); still = 0; } } else still = 0; last = d; } }
    let last = 99, still = 0;
    while (Date.now() - t0 < max) { const d = await steer(x, z); if (d < .6) return true; if (Math.abs(last - d) < .02) { if (++still > 12) break; } else still = 0; last = d; }
    console.log(ts(), 'NOT THERE', x, z, 'left', last.toFixed(1), 'm; he at', JSON.stringify(await page.evaluate(() => window.__arcade.snapshot().position.map(v => +v.toFixed(1))))); return false; };
  const go = goUntil;
  // face a point: a short step toward it, then stand (the camera settles behind him)
  const face = async (x, z) => { const s = await page.evaluate(() => window.__arcade.snapshot().position); const dx = x - s[0], dz = z - s[2], l = Math.hypot(dx, dz) || 1; await steer(s[0] + dx / l * 3, s[2] + dz / l * 3); await wait(150); };
  const st = async l => console.log(ts(), l, JSON.stringify(await page.evaluate(() => { const r = window.__vlRun, p = window.__vlPlay, a = window.__arcade.snapshot(); return { run: r?.phase, playT: r?.playT, page: p?.page?.state, trap: p?.trap?.state, how: p?.trap?.how, things: p?.things?.length, step: r?.step, caught: r?.caught, phase: p?.phase, problems: p?.problems?.map?.(x => x.id + (x.solved ? '+' : '-')), met: p?.met?.length, zip: a.position.map(v => +v.toFixed(1)), pages: p?.pagesOn, inward: p?.inward ? { open: p.inward.open, opened: p.inward.opened, words: p.inward.words } : null, seal: p?.seal?.state }; })));
  const until = async (label, f, max = 60000) => { for (let t = 0; t < max; t += 500) { if (await page.evaluate(f)) { await st(label); return true; } await wait(500); } await st('TIMEOUT ' + label); return false; };
  const touch = async id => { const r = await page.evaluate(id => { const I = window.__vlPlay.inward, S = I.srcs.find(x => x.s.id === id), z = window.__arcade.snapshot().position; if (!S) return 'none'; const d = Math.hypot(z[0] - S.at.x, z[2] - S.at.z); if (!I.active || d > 3.2) return 'too far ' + d.toFixed(1) + (I.active ? '' : ' (way not on)'); I.touch(id); return 'ok'; }, id); console.log(ts(), 'touch', id, r); };
  const sayG = async w => { const r = await page.evaluate(w => window.__vlPlay.inward.open ? window.__vlPlay.inward.sayGhost(w) : 'ring shut', w); console.log(ts(), 'say ghost', w, r); };
  if (!(await page.evaluate(() => !!window.__vlPlay && !!window.__vlRun))) { console.log('NO PLAY OR RUN'); return; }
  { const filmOn = await page.evaluate(() => !!window.__vlFilm?.playing);
    console.log(ts(), 'film playing', filmOn);
    if (filmOn) { let k = 0; for (let i = 0; i < 240; i++) { if (i % 10 === 0 && k < 9) await shot('film' + (k++)); const p = await page.evaluate(() => window.__vlFilm?.playing); if (!p) break; await wait(500); }
      // the hand-over: two frames 0.1 s apart either side of it
      await shot('handover-a'); await wait(120); await shot('handover-b'); await wait(1200); await shot('handover-c'); } }
  if (process.env.FX1_FROM === 'scene') await until('scene', () => window.__vlRun.phase === 'scene', 30000); else {
  await wait(2500); await st('start');
  // the play: things made, the page comes loose, a bird fetches it
  await say('a red kite'); await wait(1800); await shot('first-kite'); await wait(1700); await say('bigger'); await wait(3000);
  await say('lantern'); await wait(2500); await say('many'); await wait(6000);
  // ("bigger" and "many" are acts, not makings: PLAY_PAGE.loose wants four things made) two more
  await say('cloud'); await wait(8000); await shot('play-cloud'); await say('boat'); await wait(8000); await shot('play-boat');
  await until('page loose', () => window.__vlPlay.page.state === 'loose', 90000);
  await shot('page-loose'); await say('bird');
  if (!(await until('caught', () => window.__vlRun.caught, 15000))) { await say('bird'); await until('caught by a second bird', () => window.__vlRun.caught, 15000); }
  await shot('page-caught');
  // he plays on until the Warden may come (90 s of play), then starts the next making: the line opens, letters typed
  await until('90 s of play near', () => window.__vlRun.playT > 86, 60000);
  await page.evaluate(() => window.__vlPlay.openLine()); await wait(400); await page.keyboard.type('a cl', { delay: 160 });
  await until('scene', () => window.__vlRun.phase === 'scene', 15000);
  }
  { await wait(1600); const ft = await page.evaluate(() => new Promise(res => { const a = []; let l = performance.now(); const f = n => { a.push(n - l); l = n; if (a.length < 240) requestAnimationFrame(f); else res(a); }; requestAnimationFrame(f); }));
    const s = ft.slice(5).sort((a, b) => a - b), q = p => s[Math.floor(p * (s.length - 1))].toFixed(1); console.log(ts(), 'FRAMES at his arrival: median', q(.5), 'p90', q(.9), 'p99', q(.99), 'n', s.length); }
  for (const [n, at] of [['low', 3], ['him', 6.4], ['faces', 10], ['dome', 27.5], ['drain', 33], ['refuse', 36.5], ['give', 39.4], ['give2', 41.2], ['fall', 43.2], ['out', 45.6], ['gone', 49]]) {
    const now = await page.evaluate(() => window.__vlRun.t ?? null); if (now !== null && now >= 0) await wait(Math.max(0, (at - now) * 1000)); await shot('scene-' + n); }
  await until('after', () => window.__vlRun.phase === 'after', 90000);
  await wait(3000); await st('control back'); await shot('control-back');
  // words back: letters for a word he lacks, the page at his feet, the signs, the gardener
  await say('bridge'); await wait(3500); await shot('blocks');
  { const b = await page.evaluate(() => { const z = window.__arcade.snapshot().position; let best = null, bd = 99; for (const x of window.__vlPlay.blocks ?? []) { const d = Math.hypot(x[1] - z[0], x[3] - z[2]); if (x[2] < 1.2 && d < bd) { bd = d; best = [x[1], x[3]]; } } return best; });
    console.log(ts(), 'block to step on', JSON.stringify(b));
    if (b) { const z0 = await page.evaluate(() => window.__arcade.snapshot().position); const dx = z0[0] - b[0], dz = z0[2] - b[1], dl = Math.hypot(dx, dz) || 1; await goUntil(b[0] + dx / dl * 1.1, b[1] + dz / dl * 1.1, 6000); for (let i = 0; i < 16; i++) { await steer(b[0], b[1]); const y = await page.evaluate(() => window.__arcade.snapshot().position[1]); if (y > .3) { console.log(ts(), 'ON BLOCK y', y.toFixed(2)); break; } }
      await page.keyboard.down('w'); await wait(500); await page.keyboard.up('w'); await shot('block-step'); await wait(150); await shot('block-step2'); await st('block'); } }
  // inside the shell: he looks at the bells (their picture comes to him), walks to the thin place, holds, sets the bell in the row
  await until('shell closed', () => window.__vlPlay.trap.state === 'closed', 8000);
  await goUntil(.4, .9, 9000); await face(1.25, -2.1); await wait(2500);
  for (let i = 0; i < 8; i++) { const [have, dy, dp] = await page.evaluate(() => { const s = window.__arcade.snapshot(), z = s.position, c = s.camera, w = Math.atan2(c[0] - 1.25, c[2] + 2.1), b = Math.atan2(c[0] - z[0], c[2] - z[2]), a = Math.atan2(Math.sin(b - w), Math.cos(b - w)); return [window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'), a, s.view.pitch]; });
    console.log(ts(), 'bells: picture', have, 'off by', dy.toFixed(2), 'pitch', (dp ?? 0).toFixed(2)); if (have) break;
    const v = page.viewportSize(), x = v.width * .6, y = v.height * .5; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + Math.max(-x * .5, Math.min(x * .5, dy / .004)), y, { steps: 10 }); await page.mouse.up(); await wait(2200); }
  await until('bell picture', () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'), 3000); await shot('bells');
  { const seam = await page.evaluate(() => window.__vlPlay.trap.seam.toArray()), dx = .3 - seam[0], dz = 2.6 - seam[2], l = Math.hypot(dx, dz); await goUntil(seam[0] + dx / l * 2.4, seam[2] + dz / l * 2.4, 12000); await face(seam[0], seam[2]); await wait(800); await shot('at-seam');
    for (let i = 0; i < 4 && !(await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen)); i++) { await page.keyboard.down('Space'); await wait(560); await page.keyboard.up('Space'); await wait(900); } console.log(ts(), 'wheel open', await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen), 'pick', await page.evaluate(() => window.__vlPlay.pieces.pick('pic-bell'))); await wait(900); await shot('row-bell'); await page.keyboard.press('Enter');
    await until('shell gives way', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 15000); await wait(1200); await shot('shell-opening'); await until('shell gone', () => window.__vlPlay.trap.state === 'open', 8000); await shot('shell-gone'); }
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
  // the exchanges, by what the seal is asking (its exchange number), until it is won; a lost one is fought again
  for (let i = 0; i < 14 && (await S()).state !== 'won'; i++) {
    if ((await S()).state === 'waiting') await go(2.5, -41.4, 6000);
    const s0 = await sUntil(s => s.state === 'exchange' || s.state === 'won', 20000); if (s0.state !== 'exchange') continue;
    const ex = await page.evaluate(() => window.__vlPlay.seal.exchange); console.log(ts(), 'exchange', ex); await shot('seal-e' + (i + 1));
    if (ex === 0) { await sUntil(s => s.said >= 1 || s.state !== 'exchange', 12000); await go(.6, -44.6, 5000); await touch('door'); }
    else if (ex === 1) { await go(4.6, -43.8, 5000); await touch('sleeper'); await sUntil(s => s.last === 'will' || s.state !== 'exchange', 12000); await sayG('rest'); }
    else { await go(.6, -44.6, 5000); await touch('door'); await wait(2600); await touch('door'); }
    console.log(ts(), 'E', JSON.stringify(await sUntil(s => s.state !== 'exchange', 15000))); await wait(300);
  }
  await shot('e3-held');
  await until('seal open', () => window.__vlPlay.seal.state === 'won', 15000); await wait(5000); await shot('seal-sinking'); await wait(2000);
  await say('kite'); await wait(900); await shot('first-aloud'); await wait(2600); await shot('first-aloud2');
  // the way on, the Gate, the lab
  await goUntil(2.5, -49.4, 9000); await shot('beyond'); for (const z of [-51, -52.5, -54, -56]) { if ((await page.evaluate(() => window.__vlRun.phase)) !== 'after') break; await goUntil(2.5, z, 2500); }   // (the white takes him while he walks: stop then)
  await until('gate', () => window.__vlRun.phase === 'gate', 25000); await wait(2500); await shot('gate');
  await wait(6000); await shot('gate-asked'); await until('end', () => window.__vlRun.phase === 'end', 40000); for (let i = 0; i < 6; i++) { await wait(3000); await shot('lab-shot' + i); } await until('lab done', () => window.__vlRun.labDone, 60000);
  await wait(3000); await shot('lab'); await wait(6000); await st('lab'); await shot('lab2');
  console.log('RUN SECONDS', ts());
};
