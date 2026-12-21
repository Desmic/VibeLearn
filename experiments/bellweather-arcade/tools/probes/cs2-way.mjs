// Task CS2 (from wo1-way.mjs): the whole way from the end of the Warden's scene to the lab's lines, played (the same script before and after).
// Start: `&run=warden&film=0` (the scene's own shortcut). After the scene only player moves: the stick (w/a/s/d, relative to
// the camera, short presses), standing still to look, the hold (Space), a tap on a piece (pieces.pick) and on his chest
// (Enter), the say line (dream.send), a touch and a ghost tap by the pool and the seal (what a tap does). No teleport.
// Writes <OUT>/steps.json: per step whether it came, the wall seconds since the scene ended, a still.
//   WO1_OUT=quality/wo1/b0-844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir>
//     --extra "&film=0&run=warden" --wait 3000 --script tools/probes/wo1-way.mjs
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.CS2_OUT || 'quality/cs2/way'; mkdirSync(OUT, { recursive: true });
  const T0 = Date.now(); let TF = 0; const ts = () => ((Date.now() - T0) / 1000).toFixed(1), tf = () => TF ? +((Date.now() - TF) / 1000).toFixed(1) : null;
  const wait = ms => page.waitForTimeout(ms), log = [], steps = [];
  const note = (k, v) => { log.push({ t: +ts(), k, v }); console.log(ts(), k, typeof v === 'string' ? v : JSON.stringify(v)); };
  let n = 0; const shot = async name => { const f = `${OUT}/${String(++n).padStart(2, '0')}-${name}.png`; await page.screenshot({ path: f }); note('shot', f); return f; };
  const st = () => page.evaluate(() => { const r = window.__vlRun, p = window.__vlPlay, a = window.__arcade.snapshot();
    return { run: r?.phase, step: r?.step, play: p?.phase, trap: p?.trap?.state, page: p?.page?.state, met: p?.met?.length, problems: p?.problems?.map?.(x => x.id + (x.solved ? '+' : '-')).join(' '),
      pieces: p?.pieces?.pieces?.filter(x => x.kind !== 'word').map(x => x.id).join(' '), inward: p?.inward ? (p.inward.active ? 'on' : 'off') + (p.inward.solved ? ' solved' : '') : null, seal: p?.seal?.state,
      zip: a.position.map(v => +v.toFixed(1)) }; });
  const step = async (id, came, extra = {}) => { const s = await st(), still = await shot(id); steps.push({ id, came, at: tf(), still, ...extra, state: s }); note('STEP ' + id + (came ? ' came' : ' DID NOT COME'), { at: tf(), ...s }); writeFileSync(OUT + '/steps.json', JSON.stringify(steps, null, 1)); };
  const until = async (label, f, max) => { for (let t = 0; t < max; t += 300) { if (await page.evaluate(f)) return true; await wait(300); } note('TIMEOUT ' + label, await st()); return false; };
  const say = async t => { note('say', t); await page.evaluate(t => window.__vlDream.send(t), t); };
  // walking as a player does: the stick, relative to where the camera looks, in short presses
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
  // a player walks round a post: a path over the game's own walkable ground (0.3 m cells), then the stick along it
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
  const go = async (x, z, max = 20000) => { const t0 = Date.now(); const P = await pathTo(x, z);
    if (P && P.pts.length > 1) for (const [wx, wz] of P.pts.slice(0, -1)) { let last = 99, still = 0, side = 0; while (Date.now() - t0 < max) { const d = await steer(wx, wz); if (d < .5) break; if (Math.abs(last - d) < .02) { if (++still > 5) { if (side > 3) break; const k = side++ % 2 ? 'a' : 'd'; await page.keyboard.down(k); await wait(350); await page.keyboard.up(k); still = 0; } } else still = 0; last = d; } }
    let last = 99, still = 0;
    while (Date.now() - t0 < max) { const d = await steer(x, z); if (d < .6) return true; if (Math.abs(last - d) < .02) { if (++still > 12) break; } else still = 0; last = d; }
    note('NOT THERE', [x, z, await st()]); return false; };
  // face a point: a short step toward it, then stand (the camera settles behind him)
  const face = async (x, z) => { const s = await page.evaluate(() => window.__arcade.snapshot().position); const dx = x - s[0], dz = z - s[2], l = Math.hypot(dx, dz) || 1; await steer(s[0] + dx / l * 3, s[2] + dz / l * 3); await wait(150); };
  // a tap reaches a thing within 3.2 m (inward-place's onDown); a ghost is tapped only on the open ring
  const touch = async id => { const r = await page.evaluate(id => { const I = window.__vlPlay.inward, S = I.srcs.find(x => x.s.id === id), z = window.__arcade.snapshot().position; if (!S) return 'none'; const d = Math.hypot(z[0] - S.at.x, z[2] - S.at.z); if (!I.active || d > 3.2) return 'too far ' + d.toFixed(1) + (I.active ? '' : ' (way not on)'); I.touch(id); return 'ok'; }, id); note('touch ' + id, r); };
  const sayG = async w => { const r = await page.evaluate(w => window.__vlPlay.inward.open ? window.__vlPlay.inward.sayGhost(w) : 'ring shut', w); note('say ghost ' + w, r); };

  // (resumed, 22 Dec) the longest time between two frames, in windows with no still being taken (a still holds the page itself)
  await page.evaluate(() => { let last = performance.now(); window.__gap = { max: 0, over: [] }; const f = () => { const n = performance.now(), d = n - last; last = n; if (d > window.__gap.max) window.__gap.max = d; if (d > 100) window.__gap.over.push(Math.round(d)); requestAnimationFrame(f); }; requestAnimationFrame(f); });
  const gapWait = async (label, ms) => { await wait(120); await page.evaluate(() => { window.__gap.max = 0; window.__gap.over = []; }); await wait(ms); const g = await page.evaluate(() => ({ max: Math.round(window.__gap.max), over: window.__gap.over.slice(0, 12) })); note('GAP ' + label, { overMs: ms, ...g }); return g; };
  // (22 Dec: at 1920x1080 lock 2 was missed when the page ran slow, the seal never woke, and he spoke with the way still shut)
  // each lock is tried again until it has opened
  const opened = () => page.evaluate(() => window.__vlPlay.inward.solved ? 9 : window.__vlPlay.inward.opened);
  const lock = async (n, f) => { for (let i = 0; i < 5; i++) { await f(); for (let t = 0; t < 4000; t += 250) { if ((await opened()) >= n) return true; await wait(250); } note('lock ' + n + ' again', await opened()); } return false; };
  if (!(await until('play', () => !!window.__vlPlay?.trap && !!window.__vlRun, 60000))) { note('NO PLAY', ''); return; }
  // ── the scene (the shortcut brings him at 2 s); watched through, two stills
  await until('scene', () => window.__vlRun.phase === 'scene', 20000);
  for (const at of [27.5, 49]) { for (let i = 0; i < 400; i++) { if ((await page.evaluate(() => window.__vlRun.t ?? 0)) >= at || (await page.evaluate(() => window.__vlRun.phase)) !== 'scene') break; await wait(150); } await shot('scene-' + at); }
  // ── 1 the take ends: the shell closes, control back
  { const ok = await until('free', () => window.__vlRun.phase === 'after', 90000); TF = Date.now(); await wait(2500); await step('trap-closed', ok && (await page.evaluate(() => window.__vlPlay.trap.state)) !== 'off'); }
  await wait(3000); await step('inside', true, { cam: await page.evaluate(() => window.__vlDebug.camera.position.toArray().map(v => +v.toFixed(2))) });
  // ── 2 inside: try to walk north (the wall), then look at the bell (a picture), then hold by the seam
  { const z0 = await page.evaluate(() => window.__arcade.snapshot().position); await go(z0[0], -6, 5000); await step('wall-north', true); }
  await go(.4, .9, 9000); await face(1.25, -2.1); await wait(3500);
  { const got = await page.evaluate(() => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-bell')); await step('bell-picture', got); }
  const seam = await page.evaluate(() => window.__vlPlay.trap.seam.toArray());
  { const dx = .3 - seam[0], dz = 2.6 - seam[2], l = Math.hypot(dx, dz); await go(seam[0] + dx / l * 2.4, seam[2] + dz / l * 2.4, 12000); await face(seam[0], seam[2]); await wait(800); await step('at-seam', true, { seam }); }
  { await page.keyboard.down('Space'); await wait(560); await page.keyboard.up('Space'); await wait(700);
    const open = await page.evaluate(() => window.__vlPlay.pieces.wheel.isOpen); await step('wheel', open);
    if (open) { note('pick bell', await page.evaluate(() => window.__vlPlay.pieces.pick('pic-bell'))); await wait(900); await shot('row-ghost'); await page.keyboard.press('Enter'); }
    const ok = await until('trap opens', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 15000); await wait(1200); await step('trap-opening', ok, { how: await page.evaluate(() => window.__vlPlay.trap.how) });
    await wait(3500); await step('trap-open', ok); }
  note('scene objects', await page.evaluate(() => { const r = { seal: 0, sealVisible: false, shell: 0, pages: 0 }; window.__vlDebug.scene.traverse(x => { if (x.name === 'seal') { r.seal++; r.sealVisible = x.visible; } if (x.name === 'warden-trap' && x.visible) r.shell++; }); r.ground = window.__vlPlay.page.ground; r.pagesOn = window.__vlPlay.pagesOn; return r; }));
  // ── 3 the way north: the page (if not read already), words, the dark way, the door, the gap
  { const pg = await page.evaluate(() => window.__vlPlay.page.ground);
    if (pg && (await page.evaluate(() => window.__vlPlay.page.state)) !== 'read') { await go(pg[0], pg[2], 9000); for (let i = 0; i < 30; i++) { if (await page.evaluate(() => window.__vlPlay.page.state === 'read')) break; await steer(pg[0], pg[2]); await wait(150); } await wait(2000); }
    await step('page-read', await page.evaluate(() => window.__vlPlay.page.state === 'read'), { met: await page.evaluate(() => window.__vlPlay.met) }); }
  await go(-2.6, 6.0); await wait(1500); await go(3.6, 3.0); await wait(7000); await step('words-met', true, { met: await page.evaluate(() => window.__vlPlay.met), borrowed: await page.evaluate(() => window.__vlPlay.borrowed) });
  await go(1.7, -2.6); await wait(1200); await say('bell'); await wait(4500); await step('dark', await page.evaluate(() => window.__vlPlay.problems.find(p => p.id === 'dark')?.solved));
  await go(3.0, -3.0); await wait(1000); await go(2.3, -6.5); await go(2.5, -9.6); await wait(1200); await say('bird'); await wait(5500); await step('door', await page.evaluate(() => window.__vlPlay.problems.find(p => p.id === 'door')?.solved));
  await go(2.5, -11.3); await wait(1200); await say('bridge'); await until('crossed', () => !!window.__vlPlay.inward.active, 20000); await wait(2500); await step('gap', await page.evaluate(() => !!window.__vlPlay.inward.active));
  // ── 4 the pool's three locks
  await go(2.5, -20.4); await go(2.5, -26.4); await wait(2500); await step('pool-rim', (await page.evaluate(() => window.__arcade.snapshot().position[2])) < -24);
  { const ok = await lock(1, async () => { await go(1.2, -28.2); await wait(1500); await touch('lily'); await wait(3500); await sayG('frog'); }); await step('lock-1', ok); }
  { const ok = await lock(2, async () => { await go(-.6, -29.6); await go(-1.1, -31.8); await touch('boat'); await wait(3200); await go(-.5, -33.9); await touch('reed'); await wait(3200); await sayG('home'); }); await step('lock-2', ok); }
  { const ok = await lock(9, async () => { await go(1.6, -35.4); await go(4.4, -34.8); await go(5.9, -32.6); await go(5.9, -30.4); await touch('fisher'); await wait(3200); await go(4.4, -28.6); await touch('frog'); await wait(3200); await sayG('dawn'); }); await wait(1500); await step('lock-3', ok); }
  // ── 5 the seal: three exchanges won
  await go(5.9, -30.4); await go(5.7, -33.6); await go(3.6, -35.6); await go(2.5, -37.2); await go(2.5, -41.4); await wait(1000);
  const S = () => page.evaluate(() => { const s = window.__vlPlay.seal; return { state: s.state, last: s.duel?.last ?? null, said: s.duel?.said ?? 0 }; });
  const sUntil = async (f, max = 30000) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await wait(300); } note('seal TIMEOUT', await S()); return S(); };
  { const s = await sUntil(s => s.state === 'meet' || s.state === 'exchange', 12000); await step('seal-meets', s.state === 'meet' || s.state === 'exchange'); }
  // the exchanges, by what the seal is asking (its exchange number), until it is won; a lost one is fought again
  for (let i = 0; i < 14 && (await S()).state !== 'won'; i++) {
    if ((await S()).state === 'waiting') await go(2.5, -41.4, 6000);
    const s0 = await sUntil(s => s.state === 'exchange' || s.state === 'won', 20000); if (s0.state !== 'exchange') continue;
    const ex = await page.evaluate(() => window.__vlPlay.seal.exchange); note('exchange', ex);
    if (ex === 0) { await sUntil(s => s.said >= 1 || s.state !== 'exchange', 12000); await go(.6, -44.6, 5000); await touch('door'); }
    else if (ex === 1) { await go(4.6, -43.8, 5000); await touch('sleeper'); await sUntil(s => s.last === 'will' || s.state !== 'exchange', 12000); await sayG('rest'); }
    else { await go(.6, -44.6, 5000); await touch('door'); await wait(2600); await touch('door'); }
    note('E', await sUntil(s => s.state !== 'exchange', 15000)); await wait(300);
  }
  { const ok = await until('seal won', () => window.__vlPlay.seal.state === 'won', 15000); await wait(1500); await step('seal-answers-won', ok); }
  // ── 6 the space opens; his speech; the way on
  { const ok = await until('voice back', () => window.__vlZipV3?.state?.().muted === false, 25000); note('voice back', ok); await gapWait('the look round, prepared', 2500); note('jobs', await page.evaluate(() => window.__vlRun.look ?? null)); await shot('opens'); }
  // CS2_AT="x,z x,z": he walks on (the way north) before he speaks
  if (process.env.CS2_AT) for (const q of process.env.CS2_AT.split(' ')) { const [x, z] = q.split(',').map(Number); await go(x, z, 9000); }
  const voice = () => page.evaluate(() => ({ play: window.__vlPlay.phase, muted: window.__vlZipV3?.state?.().muted ?? null, expression: window.__vlZipV3?.state?.().expression ?? null, quiet: +(window.__vlRun.state.quiet ?? 0).toFixed(2) }));
  await step('opened', (await page.evaluate(() => window.__vlPlay.seal.state)) === 'won', { voice: await voice() });
  // WO1_SAY=0: he says nothing after the seal (his answer to the Gate is then the first thing said aloud)
  if (process.env.CS2_SAY !== '0') { const n0 = await page.evaluate(() => window.__vlPlay.things.length); await wait(+(process.env.CS2_PAUSE ?? 700)); await say('kite'); note('voice at once', await voice()); await gapWait('his first word', 600); note('face', await page.evaluate(() => window.__vlRun.face ?? null));
    for (const [i, ms] of [[0, 300], [1, 600], [2, 700], [3, 800], [4, 900], [5, 1200]]) { await wait(ms); await shot('first-said-' + i); note('voice', await voice()); note('cam', await page.evaluate(() => ({ cam: window.__vlDebug.camera.position.toArray().map(v => +v.toFixed(2)), fov: +window.__vlDebug.camera.fov.toFixed(1), zip: window.__arcade.snapshot().position.map(v => +v.toFixed(2)), face: window.__vlRun.face ?? null }))); }
    const n1 = await page.evaluate(() => window.__vlPlay.things.length); await step('first-said', n1 > n0, { things: [n0, n1], voice: await voice() }); }
  // (CS2) CS2_SAY=0 CS2_STILL=1: a silent, still player: he stands where the seal left him until the white comes
  if (process.env.CS2_STILL === '1') { const t0 = Date.now(); for (let i = 0; i < 24 && (await page.evaluate(() => window.__vlRun.phase)) === 'after'; i++) { await gapWait('still ' + i, 1300); await shot('still-' + String(i).padStart(2, '0')); note('still', { s: +((Date.now() - t0) / 1000).toFixed(1), ...(await voice()), cam: await page.evaluate(() => window.__vlDebug.camera.position.toArray().map(v => +v.toFixed(2))), zip: (await st()).zip, face: await page.evaluate(() => window.__vlRun.face ?? null) }); } note('white came after', +((Date.now() - t0) / 1000).toFixed(1)); }
  if (process.env.CS2_STOP === '1') { note('RUN SECONDS', ts()); return; }
  // on along the way until the white comes; then, at the Gate, toward the arch
  { const t0 = Date.now(); for (const [x, z] of [[2.5, -49.4], [2.5, -54], [2.5, -56], [2.5, -60]]) { if ((await page.evaluate(() => window.__vlRun.phase)) !== 'after') break; await go(x, z, 8000); }
    const ok = await until('gate', () => window.__vlRun.phase === 'gate', 25000); await wait(1800); await step('gate', ok, { voice: await voice(), secs: +((Date.now() - t0) / 1000).toFixed(1) }); }
  { const yaw = await page.evaluate(() => window.__arcade.snapshot().view.yaw ?? 0); const p0 = await page.evaluate(() => window.__arcade.snapshot().position); await go(p0[0] - Math.sin(yaw) * 5, p0[2] - Math.cos(yaw) * 5, 6000); }
  for (let i = 0; i < 22; i++) { await wait(650); await shot('gate-' + String(i).padStart(2, '0')); note('voice', { ...(await voice()), face: await page.evaluate(() => window.__vlRun.face ?? null) }); if ((await page.evaluate(() => window.__vlRun.phase)) === 'end') break; }
  { const ok = await until('end', () => window.__vlRun.phase === 'end', 40000); await step('lab-dark', ok); }
  for (let i = 0; i < 12; i++) { await wait(2000); await shot('lab-' + i); if (await page.evaluate(() => window.__vlRun.labDone)) break; }
  { const ok = await until('lab done', () => window.__vlRun.labDone, 60000); await wait(1500); await step('lab-done', ok); }
  note('RUN SECONDS', ts());
  writeFileSync(OUT + '/log.json', JSON.stringify(log, null, 1)); writeFileSync(OUT + '/steps.json', JSON.stringify(steps, null, 1));
};
