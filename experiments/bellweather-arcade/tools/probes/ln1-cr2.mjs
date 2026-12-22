// Task LN1: the four faults of docs/reviews/CODE-REVIEW-CR2-20261222.md in the running game.
//   node tools/probes/ln1-cr2.mjs --root <build>/out --out quality/ln1/<label> --size 844x390 --what cost|words|two [--gap 1.5]   (cost: a timing run; words and two: look runs, VL_LOOK=1)
//   words: from the Warden's scene. CR2-03 (ms of the yaw, ms of script a frame), CR2-02 (a star made at the dark arch while shut in, then the
//          shell opened), CR2-01 (a word dropped with the long streamer between the lens and him: the streamer's size every 0.1 s)
//   two:   CR2-04: two makings --gap seconds apart, standing still: the lens's place each frame, its largest step
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const what = arg('what', 'words'), size = arg('size', '844x390'), out = arg('out'); const back = await takeLock('ln1'); let g;
try {
  g = await openGame({ root: arg('root'), out, size, query: { film: 0, music: 0, voices: 0, ...(what !== 'two' ? { run: 'warden' } : {}) } }); const { page, ev, wait } = g;
  if (what === 'two') {
    await wait(5000); await ev(() => { const D = window.__vlDebug, A = window.__ln1c = []; const f = t => { const c = D.camera, d = c.getWorldDirection(new D.THREE.Vector3()); A.push([t, ...c.position.toArray(), ...d.toArray()]); requestAnimationFrame(f); }; requestAnimationFrame(f); });
    const gap = +arg('gap', 1.5) * 1000; await ev(() => window.__vlDream.send('kite')); const t0 = await ev(() => performance.now()); for (let i = 0; i < 2; i++) { await wait(gap / 2 - 120); await g.still('first'); }
    await wait(Math.max(0, t0 + gap - await ev(() => performance.now()))); await ev(() => window.__vlDream.send('boat')); const t1 = await ev(() => performance.now());
    for (let i = 0; i < 8; i++) { await g.still('second'); await wait(100); } await wait(2500); await g.still('rest');
    const A = await ev(() => window.__ln1c), rows = A.slice(1).map((r, i) => { const p = A[i], m = Math.hypot(r[1] - p[1], r[2] - p[2], r[3] - p[3]), a = Math.acos(Math.min(1, r[4] * p[4] + r[5] * p[5] + r[6] * p[6])) * 57.3; return { t: +((r[0] - t0) / 1000).toFixed(3), dt: +(r[0] - p[0]).toFixed(1), m: +m.toFixed(3), deg: +a.toFixed(2) }; });
    writeFileSync(out + '/lens.json', JSON.stringify(rows)); const near = rows.filter(r => Math.abs(r.t - (t1 - t0) / 1000) < .25), all = rows.filter(r => r.t > 0 && r.t < 12), top = a => [...a].sort((x, y) => y.m - x.m).slice(0, 4);
    g.log('second making at', ((t1 - t0) / 1000).toFixed(2)); g.log('largest steps of the lens round it', top(near)); g.log('largest steps in the whole', top(all));
  } else {
    await g.until('after', () => window.__vlRun.phase === 'after', 150000); await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 20000); await wait(2500);
    if (what === 'cost') {
    g.log('CR2-03 ms of one snapshot, of one yaw', await ev(() => { const A = window.__arcade, n = 400; let a = performance.now(); for (let i = 0; i < n; i++) A.snapshot(); const s = (performance.now() - a) / n; if (!A.viewYaw) return [+s.toFixed(4), null]; a = performance.now(); for (let i = 0; i < n * 100; i++) A.viewYaw(); return [+s.toFixed(4), +((performance.now() - a) / n / 100).toFixed(6)]; }));
    const cdp = await page.context().newCDPSession(page); await cdp.send('Performance.enable'); const M = async () => Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m => [m.name, m.value]));
    for (let i = 0; i < 4; i++) { const a = await M(), f0 = await ev(() => window.__arcade.snapshot().frames); await wait(5000); const b = await M(), f1 = await ev(() => window.__arcade.snapshot().frames); g.log('CR2-03 script ms a frame', ((b.ScriptDuration - a.ScriptDuration) * 1000 / (f1 - f0)).toFixed(3), 'frames a second', ((f1 - f0) / 5).toFixed(1)); }
    } else {
    // CR2-01: the streamer between the lens and him (he stands beyond it, the view behind it)
    const src = id => ev(id => { const S = window.__ln1src ??= (() => { const o = {}; window.__vlDebug.scene.traverse(x => { if (/ribbon|streamer/i.test(x.name)) o[x.name] = x; }); return o; })(); return Object.keys(S); }, id); g.log('streamers by name', await src());
    await g.goTo(-3.0, 4.7, 12000); await g.lookAt(-2.9, 0); await wait(1800); await g.still('streamer-before'); await g.note('by the streamer');
    await ev(() => { const P = window.__vlPlay, D = window.__vlDebug, V = new D.THREE.Vector3(), z = window.__arcade.snapshot().position, cam = D.camera.position, F = window.__ln1f = { rows: [], t0: performance.now(), obs: [] };
      // every play thing standing nearer the lens than he is, however it is called: its size as the word falls
      const dz = Math.hypot(z[0] - cam.x, z[2] - cam.z); for (const o of P.root.children) { o.getWorldPosition(V); if (Math.hypot(V.x - cam.x, V.z - cam.z) < dz + 1.2 && o.visible && o.scale.x > .5 || /^word-carrier/.test(o.name)) F.obs.push(o); }
      const f = () => { F.rows.push([Math.round(performance.now() - F.t0), ...F.obs.map(o => +o.scale.x.toFixed(2))]); if (performance.now() - F.t0 < 9000) requestAnimationFrame(f); }; requestAnimationFrame(f); });
    await ev(() => window.__vlDream.send('garden')); for (let i = 0; i < 6; i++) { await wait(450); await g.still('garden'); } await wait(6500);
    const F = await ev(() => ({ rows: window.__ln1f.rows, names: window.__ln1f.obs.map(o => (o.name || o.type) + ' ' + o.position.toArray().map(v => +v.toFixed(1)).join(',')) })); g.log('CR2-01 things near the lens', F.names); g.log('CR2-01 smallest size of each as the word was read', F.names.map((n, i) => Math.min(...F.rows.map(r => r[i + 1])))); writeFileSync(out + '/fold.json', JSON.stringify(F));
    // CR2-02: a star, met inside the shell, made at the dark arch; then the shell opens
    { const pg = await ev(() => window.__vlPlay.page.ground); if (pg) await g.goTo(pg[0], pg[2], 12000); await wait(4000); g.log('phase', await ev(() => window.__vlPlay.phase)); }
    await g.goTo(-3.0, 2.2, 12000); await wait(2500); g.log('met', await ev(() => window.__vlPlay.met)); await g.goTo(1.6, -1.7, 12000); await g.lookAt(1.7, -4.8); await wait(800);
    await g.say('star'); await wait(3500); await g.still('star-shut'); g.log('CR2-02 shut in', await ev(() => ({ trap: window.__vlPlay.trap.state, problems: window.__vlPlay.problems, things: window.__vlPlay.things.map(t => t.word) })));
    g.log('REMOTE the shell is opened by the script'); await ev(() => window.__vlPlay.trap.open('probe')); for (let i = 0; i < 7; i++) { await wait(900); await g.still('star-open'); } g.log('CR2-02 shell gone', await ev(() => ({ trap: window.__vlPlay.trap.state, problems: window.__vlPlay.problems })));
    }
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
