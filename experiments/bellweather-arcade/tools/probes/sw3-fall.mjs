// Task SW3: what a dropped word costs as it falls, and where it lies. Six words said one after another from one spot after the
// Warden's scene (`&run=warden`), as the reviewer said them (3 s apart). Written on the maintained player (lib/player.mjs).
//   node tools/probes/sw3-fall.mjs --root <build>/out --out quality/sw3/<label>-<what>-<844|1920> --size 844x390 --what cost|prof|stills|walk|gap [--words a,b] [--every 3] [--at x,z]
//   cost:   no stills. For each word, main-thread ms of every frame round it (every requestAnimationFrame callback timed, and the send
//           itself), the gaps between frames, what was compiled and uploaded. Twice: the second time once every block has crumbled.
//   prof:   the same words under Chrome's sampling profiler: which functions the longest pieces of work were spent in.
//   stills: five stills a word, each letter's box, faults (cut, behind him, under a line, on another word's letters) and speech's place each frame.
//   gap:    BRIDGE said at the gap; stills across the crossing.
// The caller holds the game lock (tools/probes/sw3-run.sh takes it).
import { openGame } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const what = arg('what', 'cost'), size = arg('size', '844x390'), out = arg('out'), every = +arg('every', 3) * 1000;
const words = arg('words', what === 'gap' ? 'bridge' : 'bridge,kite,lantern,garden,dolphin,moon').split(',');
const g = await openGame({ root: arg('root'), out, size, query: { film: 0, ...(what === 'gap' ? { pf3: 'gap' } : { run: 'warden' }), music: 0, voices: 0, ...Object.fromEntries(new URLSearchParams(arg('query', ''))) }, trace: false });
const med = a => [...a].sort((x, y) => x - y)[a.length >> 1] ?? 0, r2 = v => +v.toFixed(2);
try {
  await g.until('control back', what === 'gap' ? () => window.__vlPlay.phase === 'words' : () => window.__vlRun.phase === 'after', 150000); await g.wait(4000);
  await g.ev(() => {
    // every frame: when it began, the ms its callbacks took, the ms spent in sends since the last, programs/textures/geometries held
    const F = window.__sw3 = { rows: [], out: 0, last: 0, lines: false }, raf = window.requestAnimationFrame.bind(window), info = window.__vlDebug.renderer.info; let cur = null;
    window.requestAnimationFrame = f => raf(t => { if (!cur || cur.t !== t) { cur = { t, gap: t - F.last, cpu: 0, out: F.out, p: 0, x: 0, g: 0 }; F.last = t; F.out = 0; F.rows.push(cur); if (F.rows.length > 60000) F.rows.shift(); }
      const a = performance.now(); try { f(t); } finally { cur.cpu += performance.now() - a; cur.p = info.programs?.length ?? 0; cur.x = info.memory.textures; cur.g = info.memory.geometries; }
      if (F.lines) { const H = window.__vlHudWorld?.air; cur.lines = (H?.drawn ?? []).filter(d => d.alpha > .1 && d.kind === 'line' || d.kind === 'thought').map(d => [H.textOf(d.key)?.slice(0, 24), Math.round(d.box.x0), Math.round(d.box.y0)]); } });
    window.__sw3send = w => { const a = performance.now(); window.__vlDream.send(w); const ms = performance.now() - a; F.out += ms; return { ms, t: a, i: F.rows.length }; };
  });
  await g.wait(1500);
  const cdp = what === 'prof' ? await g.page.context().newCDPSession(g.page) : null; if (cdp) { await cdp.send('Profiler.enable'); await cdp.send('Profiler.setSamplingInterval', { interval: 200 }); }
  const log = [];
  const look = n => g.ev(n => { const D = window.__vlDebug, V = D.THREE.Vector3, cam = D.camera, z = window.__arcade.snapshot().position, HW = window.__vlHudWorld; cam.updateMatrixWorld();
    const host = document.querySelector('canvas.air-letters')?.parentElement ?? document.body, W = host.clientWidth, H = host.clientHeight, all = []; D.scene.traverse(o => { if (/^letter-block-/.test(o.name) && o.parent?.visible && o.visible) all.push(o); }); all.sort((a, b) => (a.userData.order ?? 0) - (b.userData.order ?? 0));
    const px = p => { const s = p.clone().project(cam); return [(s.x * .5 + .5) * W, (-s.y * .5 + .5) * H, s.z]; }, rt = new V(1, 0, 0).applyQuaternion(cam.quaternion);
    const zf = px(new V(z[0], z[1], z[2])), zt = px(new V(z[0], z[1] + 1.8, z[2])), zr = px(new V(z[0], z[1] + 1, z[2]).addScaledVector(rt, .3)), hw = Math.abs(zr[0] - zf[0]), zd = Math.hypot(cam.position.x - z[0], cam.position.z - z[2]), zb = [zf[0] - hw, zt[1], zf[0] + hw, zf[1]];
    const lines = (HW?.air?.drawn ?? []).filter(d => d.alpha > .1).map(d => ({ text: HW.air.textOf(d.key), box: [d.box.x0, d.box.y0, d.box.x1, d.box.y1].map(Math.round) })), hit = (a, b) => a[2] > b[0] && a[0] < b[2] && a[3] > b[1] && a[1] < b[3];
    const box = o => { const p = o.getWorldPosition(new V()), c = px(p), e = px(p.clone().addScaledVector(rt, .28)), r = Math.abs(e[0] - c[0]) * o.scale.x; return { p, z: c[2], b: [c[0] - r, c[1] - r, c[0] + r, c[1] + r].map(Math.round) }; };
    // (a newest word's letters are the last n added; the rest are older words')
    const old = all.slice(0, -n).map(box), now = all.slice(-n).map(o => { const { p, z: q, b } = box(o), f = [];
      if (q > 1 || b[0] < 0 || b[1] < 0 || b[2] > W || b[3] > H) f.push('cut'); if (hit(b, zb) && Math.hypot(p.x - cam.position.x, p.z - cam.position.z) > zd) f.push('him'); if (lines.some(l => hit(b, l.box))) f.push('line'); if (old.some(q => hit(b, q.b))) f.push('old');
      return { ch: o.name.slice(13), b, y: +p.y.toFixed(2), f: f.join('+'), at: [+p.x.toFixed(2), +p.z.toFixed(2)], k: +o.scale.x.toFixed(2) }; });
    const ys = now.map(b => b.y); return { zip: z, view: window.__arcade.snapshot().view, cam: cam.position.toArray(), old: old.length, high: +(Math.max(...ys) - Math.min(...ys)).toFixed(2), lines, drop: window.__vlPlay.dropCost, peak: window.__vlPlay.dropPeak, by: window.__vlPlay.placedBy, order: [...now].sort((a, b) => a.b[0] - b.b[0]).map(b => b.ch).join(''), blocks: now }; }, n);
  const say = async (word, pass) => {
    if (cdp) await cdp.send('Profiler.start'); const s = await g.ev(w => window.__sw3send(w), word);
    if (what === 'stills' || what === 'walk') { await g.ev(() => { window.__sw3.lines = true; }); const t0 = Date.now(); let L; for (const at of [.25, .6, 1.2, 2.4]) { const d = at * 1000 - (Date.now() - t0); if (d > 0) await g.wait(d); await g.still(`${word}-${at}`); L = await look(word.length); }
      g.log(word, 'order', L.order, '| faults', L.blocks.filter(b => b.f).map(b => b.ch + ':' + b.f).join(' ') || 'none', '| highest above lowest', String(L.high), 'm | px', String(L.blocks[0].b[2] - L.blocks[0].b[0]), '| k', String(L.blocks[0].k), '| older', String(L.old), '| lines', JSON.stringify(L.lines));
      await g.wait(Math.max(0, every - (Date.now() - t0))); const rows = await g.ev(i => window.__sw3.rows.slice(i).map(r => [Math.round(r.t), r.lines]), s.i); const p = []; let was = ''; for (const [t, l] of rows) { const k = JSON.stringify(l); if (k !== was) { p.push([t - Math.round(s.t), l]); was = k; } }
      log.push({ word, L, speech: p }); return; }
    await g.wait(cdp ? 900 : every);
    const prof = cdp ? (await cdp.send('Profiler.stop')).profile : null; if (cdp) await g.wait(every - 900);
    const rows = await g.ev(i => window.__sw3.rows.slice(Math.max(0, i - 60), i + 50), s.i), k = Math.min(60, s.i), base = rows.slice(0, k - 1), after = rows.slice(k, k + 48), all = r => r.cpu + r.out;
    const b = med(base.map(all)), b9 = [...base.map(all)].sort((x, y) => x - y)[Math.floor(base.length * .95)], w = after.reduce((a, r) => all(r) > all(a) ? r : a), wg = after.reduce((a, r) => r.gap > a.gap ? r : a);
    const e = { word, pass, send: r2(s.ms), normal: r2(b), normal95: r2(b9), during: r2(med(after.map(all))), worst: r2(all(w)), over: r2(all(w) - b), worstAt: after.indexOf(w), next: after.slice(0, 8).map(r => r2(all(r) - b)), gapNormal: r2(med(base.map(r => r.gap))), gap95: r2([...base.map(r => r.gap)].sort((x, y) => x - y)[Math.floor(base.length * .95)]), gapWorst: r2(wg.gap), gapAt: after.indexOf(wg), programs: after.at(-1).p - base.at(-1).p, textures: after.at(-1).x - base.at(-1).x, geometries: after.at(-1).g - base.at(-1).g, drop: await g.ev(() => window.__vlPlay.dropCost), peak: await g.ev(() => window.__vlPlay.dropPeak) };
    log.push(e); g.log(JSON.stringify(e)); if (prof) report(word, prof);
  };
  /** the longest unbroken pieces of work, and the functions they were in (inclusive ms, two or more) */
  const report = (word, P) => { const by = new Map(P.nodes.map(n => [n.id, n])); for (const n of P.nodes) for (const c of n.children ?? []) by.get(c).parent = n; let t = 0; const segs = []; let s = null, idle = 0;
    P.samples.forEach((id, i) => { const dt = P.timeDeltas[i + 1] ?? 0; t += dt; const n = by.get(id), f = n.callFrame.functionName; if (f === '(idle)' || f === '(program)') { idle += dt; if (idle > 600) s = null; return; } idle = 0; if (!s) segs.push(s = { t, ms: 0, fn: new Map() }); s.ms += dt / 1000;
      const seen = new Set(); for (let q = n; q; q = q.parent) { const c = q.callFrame, key = `${c.functionName || '(anon)'}@${c.url.split('/').slice(-2).join('/')}:${c.lineNumber + 1}`; if (!seen.has(key)) { seen.add(key); s.fn.set(key, (s.fn.get(key) ?? 0) + dt / 1000); } } });
    writeFileSync(`${out}/${word}.cpuprofile`, JSON.stringify(P));
    for (const q of [...segs].sort((a, b) => b.ms - a.ms).slice(0, 3)) g.log(`  ${word}: ${q.ms.toFixed(1)} ms at ${(q.t / 1000).toFixed(0)}`, '\n      ' + [...q.fn].filter(x => x[1] > .8).sort((a, b) => b[1] - a[1]).slice(0, 34).map(([k, v]) => `${v.toFixed(1)} ${k}`).join('\n      ')); };
  if (what === 'gap') {
    await g.wait(3000); await g.still('before');
    for (const w of words) { await g.ev(w => window.__sw3send(w), w); const t0 = Date.now(); for (let i = 0; Date.now() - t0 < 7500; i++) { await g.still(`${w}-${((Date.now() - t0) / 1000).toFixed(1)}`); await g.wait(150); } await g.note(w); }
  } else if (what === 'walk') {   // (task SW2's way: a turn or a few steps before each word; it ends before the gate's post)
    const press = async (k, ms) => { await g.page.keyboard.down(k); await g.wait(ms); await g.page.keyboard.up(k); await g.wait(2500); };
    for (const [k, ms, w] of [['', 0, 'bridge'], ['d', 450, 'kite'], ['a', 700, 'lantern'], ['w', 700, 'moon'], ['d', 900, 'dolphin'], ['w', 1500, 'spoon'], ['a', 1200, 'garden']]) { if (k) await press(k, ms); await say(w, 0); }
  } else for (let pass = 0; pass < (what === 'cost' ? 3 : 1); pass++) { if (pass) { // (the same measure where nothing was said: what the scene's own unevenness is)
      await g.wait(24000); for (let n = 0; n < 8; n++) { const q = await g.ev(n => { const R = window.__sw3.rows, e = R.length - n * 48; return R.slice(e - 108, e).map(r => r.cpu + r.out); }, n), b = med(q.slice(0, 60)); g.log('quiet', pass, 'normal', String(r2(b)), 'over', String(r2(Math.max(...q.slice(60)) - b))); } } for (const w of words) await say(w, pass); }
  writeFileSync(out + '/fall.json', JSON.stringify(log, null, 1));
} finally { await g.close(); }
