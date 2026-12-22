// Task FX1: the stuck place of run22, cheaply. Starts at the Warden's scene (&film=0&run=warden), reads the page, says "bell" at the bell
// frame with the shell still closed (as run22 did), then pushes the stick north, east, west and south and asks the ground which ways are
// open; then opens the shell as a player does and walks the same way north.
//   SUP_SIZE=844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --extra "&film=0&run=warden" --wait 3000 --root <out> --out <dir> --script tools/probes/fx1-bell.mjs
export default async (h, page) => {
  const T0 = Date.now(), ts = () => ((Date.now() - T0) / 1000).toFixed(1);
  const wait = ms => page.waitForTimeout(ms);
  let shotN = 0; const shot = async n => { const f = `quality/fx1/bell-${process.env.SUP_SIZE||"844"}/s-${String(++shotN).padStart(2, '0')}-${n}.png`; await page.screenshot({ path: f }); console.log(ts(), 'shot', f); };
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
  await until('scene', () => window.__vlRun.phase === 'scene', 30000); await until('after', () => window.__vlRun.phase === 'after', 120000); await wait(3000);
  await until('shell closed', () => window.__vlPlay.trap.state === 'closed', 8000);
  await goUntil(3.99, -1.2, 9000); await wait(2500); await st('page');
  await goUntil(3.6, 3.0); await wait(7500); await st('gardener');
  await goUntil(1.7, -2.6); await wait(1200); await say('bell'); await wait(4500); await st('bell said, shell closed'); await shot('dark-closed');
  const pushes = async label => { for (const [n, dx, dz] of [['north', 0, -3], ['east', 3, 0], ['west', -3, 0], ['south', 0, 3]]) { const a = await page.evaluate(() => window.__arcade.snapshot().position); for (let i = 0; i < 6; i++) await steer(a[0] + dx * 3, a[2] + dz * 3); const b = await page.evaluate(() => window.__arcade.snapshot().position), g = await page.evaluate(() => window.__vlDebug.camera.position.toArray().map(v => +v.toFixed(1)));
    console.log(ts(), label, n, 'moved', Math.hypot(b[0] - a[0], b[2] - a[2]).toFixed(2), 'm, from', a.map(v => +v.toFixed(1)).join(), 'to', b.map(v => +v.toFixed(1)).join(), 'camera', g.join()); await goUntil(1.7, -2.4, 5000); } };
  await pushes('shell closed:'); await goUntil(2.3, -6.5); await st('north, shell closed'); await shot('north-closed');
  // inside the shell: he looks at the bells (their picture comes to him), walks to the thin place, holds, sets the bell in the row
  await until('shell closed', () => window.__vlPlay.trap.state === 'closed', 8000);
  await goUntil(.4, .9, 9000); await face(1.25, -2.1); await wait(2500);
  for (let i = 0; i < 8; i++) { const [have, dy, dp] = await page.evaluate(() => { const s = window.__arcade.snapshot(), z = s.position, c = s.camera, w = Math.atan2(c[0] - 1.25, c[2] + 2.1), b = Math.atan2(c[0] - z[0], c[2] - z[2]), a = Math.atan2(Math.sin(b - w), Math.cos(b - w)); return [window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'), a, s.view.pitch]; });
    console.log(ts(), 'bells: picture', have, 'off by', dy.toFixed(2), 'pitch', (dp ?? 0).toFixed(2)); if (have) break;
    const v = page.viewportSize(), x = v.width * .6, y = v.height * .5; await page.mouse.move(x, y); await page.mouse.down(); await page.mouse.move(x + Math.max(-x * .5, Math.min(x * .5, dy / .004)), y, { steps: 10 }); await page.mouse.up(); await wait(2200); }
  await until('bell picture', () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell'), 3000); await shot('bells');
  { const seam = await page.evaluate(() => window.__vlPlay.trap.seam.toArray()), dx = .3 - seam[0], dz = 2.6 - seam[2], l = Math.hypot(dx, dz); await goUntil(seam[0] + dx / l * 2.4, seam[2] + dz / l * 2.4, 12000); await face(seam[0], seam[2]); await wait(800); await shot('at-seam');
    if (process.env.FX1_WORD) { await say('bell'); await until('shell gives way to the word', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 9000); }
    if (await page.evaluate(() => window.__vlPlay.trap.state === 'closed')) { for (let i = 0; i < 4 && !(await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen)); i++) { await page.keyboard.down('Space'); await wait(560); await page.keyboard.up('Space'); await wait(900); } console.log(ts(), 'wheel open', await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen), 'pick', await page.evaluate(() => window.__vlPlay.pieces.pick('pic-bell'))); await wait(900); await shot('row-bell'); await page.keyboard.press('Enter'); }
    await until('shell gives way', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 15000); await wait(1200); await shot('shell-opening'); await until('shell gone', () => window.__vlPlay.trap.state === 'open', 8000); await shot('shell-gone'); }
  await goUntil(1.7, -2.6); await pushes('shell open:');
  await goUntil(2.3, -6.5); await st('north, shell open'); await shot('north-open'); console.log('RUN SECONDS', ts());
};
