// Task SH1: long frames as Zip walks the court (held keys) or is put down at its places (teleports), on the RTX (High),
// live, muted. The same script before and after. Every frame over 25 ms from the first picture on is logged with where Zip
// was, whether the shadow map was redrawn in it and the programs the renderer built in it (names and the start of their keys).
//   bash tools/probes/sh1-run.sh <list>, a line:  node tools/probes/sh1-walk.mjs --root <build> --viewport 844x390 --input keyboard
//     --out quality/sh1/<label> --mode walk|teleport|map [--extra "&..."]
import { harness, arg } from '../harness.mjs';
import { writeFileSync } from 'node:fs';
const h = await harness({ title: 'SH1 walk', outDefault: 'quality/sh1/walk', tool: 'sh1walk', lane: 'art' });
const { page } = h;
const MODE = arg('mode', 'walk');
const errs = [];
page.on('pageerror', e => errs.push(String(e).slice(0, 300)));
page.on('console', m => { const t = m.text(); if (/sh1|SH1|\[kit\]|error|Error/.test(t)) console.log('[page]', (performance.now() / 1000).toFixed(1), t.slice(0, 200)); });
// the frame logger, from the page's start: every frame > 25 ms, the programs built since the frame before, shadow redraws
await page.addInitScript(() => {
  const L = window.__sh1 = { long: [], built: [], frames: 0, shadowAsks: 0, lastProg: 0, hooked: false, firstFrame: 0, marks: null, at: () => null };
  let last = performance.now();
  L.logs = []; const ci = console.info.bind(console); console.info = (...a) => { const t = String(a[0] ?? ''); if (t.startsWith('[kit]')) L.logs.push([Math.round(performance.now()), t.slice(0, 60)]); ci(...a); };
  const f = now => {
    const d = now - last; last = now; L.frames++;
    const r = window.__vlDebug?.renderer;
    if (r && !L.hooked) {   // a shadow-map redraw asked for: count it (three clears the flag once drawn)
      L.hooked = true; const sm = r.shadowMap; let v = sm.needsUpdate;
      Object.defineProperty(sm, 'needsUpdate', { get: () => v, set: x => { if (x && !v) L.shadowAsks++; v = x; } });
      // each shadow pass that draws: its time on the main thread and the programs built inside it
      const orig = sm.render.bind(sm); L.shadowPasses = [];
      sm.render = (...a) => { if (!sm.enabled || (!sm.autoUpdate && !v)) return orig(...a); const n0 = r.info.programs?.length ?? 0, t = performance.now(); orig(...a);
        const ms = performance.now() - t, n1 = r.info.programs?.length ?? 0; L.shadowPasses.push({ t: Math.round(t), ms: +ms.toFixed(1), built: n1 - n0, names: (r.info.programs ?? []).slice(n0).map(p => p.name).slice(0, 8) }); };
    }
    const progs = r?.info?.programs ?? [];
    let built = null;
    let who = null;
    if (progs.length > L.lastProg) { const fresh = progs.slice(L.lastProg); built = fresh.map(p => p.name + ' ' + String(p.cacheKey).slice(0, 60)); L.lastProg = progs.length;
      // which objects drew with them (the material's current program), named by their path
      try { const set = new Set(fresh), sc = window.__vlDebug.scene, seen = new Set(); who = [];
        const memo = L.memo ??= new WeakMap(), changed = [];
        sc.traverse(o => { const ms = o.material; if (!ms) return; for (const m of Array.isArray(ms) ? ms : [ms]) { const pr = r.properties.get(m).currentProgram;
          // a material that had another program before: what of its key changed (a define or flag switched at play time)
          const was = memo.get(m); if (pr) memo.set(m, pr);
          if (pr && was && was !== pr && set.has(pr) && changed.length < 6) { const a = String(was.cacheKey).split(','), b = String(pr.cacheKey).split(','); changed.push('CHANGED ' + (m.name || m.type) + ' ' + (a.length === b.length ? b.map((v, i) => v !== a[i] ? i + ':' + a[i] + '>' + v : null).filter(Boolean).join(' ').slice(0, 140) : 'len ' + a.length + '>' + b.length)); }
          if (pr && set.has(pr) && !seen.has(o.name + m.type)) { seen.add(o.name + m.type); let path = [], q = o; while (q && path.length < 4) { if (q.name) path.push(q.name); q = q.parent; } who.push(m.type + ':' + path.join('<')); } } });
        who = who.slice(0, 10).concat(changed);
        // how each new program differs from the nearest one built before it (key fields, by position)
        const olds = progs.slice(0, progs.length - fresh.length).map(p => String(p.cacheKey).split(','));
        for (const p of fresh.slice(0, 6)) { const k = String(p.cacheKey).split(','); let best = null, bd = 1e9;
          for (const o of olds) { if (o.length !== k.length || o[0] !== k[0]) continue; let d = 0; for (let i = 0; i < k.length; i++) if (o[i] !== k[i]) d++; if (d < bd) { bd = d; best = o; } }
          who.push('DIFF ' + k[0] + ': ' + (best ? k.map((v, i) => v !== best[i] ? i + ':' + best[i] + '>' + v : null).filter(Boolean).join(' ').slice(0, 160) : 'no kin (' + k.length + ' fields)')); }
      } catch (e) { who = ['?' + e]; } }
    else if (progs.length < L.lastProg) L.lastProg = progs.length;
    const shadow = L.shadowAsks; L.shadowAsks = 0;
    const mem = r?.info?.memory, tex = mem ? mem.textures - (L.lastTex ?? mem.textures) : 0, geo = mem ? mem.geometries - (L.lastGeo ?? mem.geometries) : 0; if (mem) { L.lastTex = mem.textures; L.lastGeo = mem.geometries; }
    if (!L.firstFrame && performance.getEntriesByName('vl:first frame').length) L.firstFrame = now;
    if (built) L.built.push({ t: Math.round(now), d: +d.toFixed(1), n: built.length, names: built, who });
    if (d > 25 && L.firstFrame) { let at = null; try { at = window.__arcade?.snapshot().position.map(v => +v.toFixed(1)); } catch {} L.long.push({ t: Math.round(now), d: +d.toFixed(1), at, shadow, built: built ? built.length : 0, tex, geo, names: built ? built.slice(0, 12) : [], tag: L.tag ?? '' }); }
    requestAnimationFrame(f);
  };
  requestAnimationFrame(f);
});
const t0 = Date.now();
await h.open('&level=city&city=1&portal=1&hud=world&dream=1&title=0&film=0&simlife=1&adaptive=0&voices=0&music=0' + arg('extra', ''));
await page.waitForFunction(() => !!window.__vlCity && !!window.__arcade, null, { timeout: 120000 }).catch(() => {});
const card = await page.evaluate(() => { const r = window.__vlDebug.renderer, gl = r.getContext(), i = gl.getExtension('WEBGL_debug_renderer_info'); return i ? gl.getParameter(i.UNMASKED_RENDERER_WEBGL) : '?'; });
console.log('SH1 renderer', card, 'viewport', JSON.stringify(page.viewportSize()), 'open took', ((Date.now() - t0) / 1000).toFixed(1), 's');
// settle: the court dresses after the first picture; wait for it, logging what loading costs
await page.waitForTimeout(+arg('wait', '12000'));
const load = await page.evaluate(() => { const m = {}; for (const e of performance.getEntriesByType('mark')) if (e.name.startsWith('vl:')) m[e.name] = Math.round(e.startTime); const L = window.__sh1;
  const ff = performance.getEntriesByName('vl:first frame')[0]?.startTime ?? 0;
  return { marks: m, firstFrame: Math.round(ff), logs: L.logs.slice(), built: L.built.filter(x => x.t >= ff - 5000), long: L.long.filter(x => x.t - x.d >= ff - 1), shadowPasses: (L.shadowPasses ?? []).slice(), programs: window.__vlDebug.renderer.info.programs.length, now: Math.round(performance.now()) }; });
console.log('SH1 LOAD', JSON.stringify({ marks: load.marks, programs: load.programs, now: load.now }));
console.log('SH1 LOAD warm', JSON.stringify(await page.evaluate(() => ({ shadowWarm: window.__vlShadowWarm ?? null, gate: window.__vlGate?.stats ?? null }))));
console.log('SH1 LOAD kit', JSON.stringify(load.logs));
console.log('SH1 LOAD shadow passes', JSON.stringify(load.shadowPasses.map(s => [s.t, s.ms, s.built])));
console.log('SH1 LOAD long frames (after the first picture):', load.long.length, 'max', Math.max(0, ...load.long.map(x => x.d)), JSON.stringify(load.long.map(x => [x.t, x.d, x.built, x.shadow, x.tex, x.geo])));
for (const b of load.built) console.log('  load built', b.t, b.d, 'ms', b.n, JSON.stringify(b.who), b.names.slice(0, 3).join(' | '));
console.log('SH1 LOAD over 50 ms:', load.long.filter(x => x.d > 50).length, 'sum of their ms', Math.round(load.long.filter(x => x.d > 50).reduce((a, x) => a + x.d, 0)), 'programs built after the first picture', load.long.reduce((a, x) => a + x.built, 0));
await page.evaluate(() => { const r = window.__vlDebug.renderer, memo = window.__sh1.memo ??= new WeakMap(); window.__vlDebug.scene.traverse(o => { const ms = o.material; if (ms) for (const m of Array.isArray(ms) ? ms : [ms]) { const p = r.properties.get(m).currentProgram; if (p) memo.set(m, p); } }); });
await page.evaluate(() => { window.__sh1.long = []; window.__sh1.built = []; window.__sh1.shadowPasses = []; window.__vlPlay?.closeLine?.(); });
const snap0 = await page.evaluate(() => window.__arcade.snapshot());
console.log('SH1 start', JSON.stringify({ pos: snap0.position, view: snap0.view }));
const out = { mode: MODE, card, viewport: page.viewportSize(), load, legs: [], long: [], built: [], errors: errs };

// the places, in order round the court (ground points near each; the planner finds walkable ground within `near`)
const PLACES = JSON.parse(arg('places', '[["making",-1,-2],["tree",-5,-0.5],["arcade",1.7,-4.8],["door",2.5,-9.5],["rail",8,0.5],["pool",2.5,7],["start",-1.2,5.6]]'));
if (MODE === 'map') {
  const grid = await page.evaluate(() => { const W = window.__arcade.walkable, rows = []; for (let z = -45; z <= 60; z += 1) { let r = ''; for (let x = -40; x <= 40; x += 1) r += W(x, z) ? '#' : '.'; rows.push(String(z).padStart(4) + ' ' + r); } return rows.join('\n'); });
  writeFileSync(h.OUT + '/walk.txt', grid);
  const named = await page.evaluate(() => { const o = []; const T = window.__vlDebug.scene; const v = new (T.position.constructor)();
    T.traverse(x => { if (x.name && x.parent && (x.parent === T || x.parent.parent === T)) { x.getWorldPosition(v); o.push([x.name, +v.x.toFixed(1), +v.z.toFixed(1)]); } }); return o; });
  writeFileSync(h.OUT + '/named.json', JSON.stringify(named));
  await page.evaluate(() => window.__arcade.frame([0, 70, 12], [0, 0, 8])); await page.waitForTimeout(800); await page.screenshot({ path: h.OUT + '/map.png' });
  await page.evaluate(() => window.__arcade.frame(null));
  await h.finish(); process.exit(0);
}

// --prof 1: a CPU profile through the walk or teleports; each frame over 50 ms gets its busiest functions (self time)
const PROF = arg('prof', '') === '1';
let cdpP = null, profAt = 0;
if (PROF) { cdpP = await page.context().newCDPSession(page); await cdpP.send('Profiler.enable'); await cdpP.send('Profiler.setSamplingInterval', { interval: 500 });
  const a = await page.evaluate(() => performance.now()); await cdpP.send('Profiler.start'); const b = await page.evaluate(() => performance.now()); profAt = (a + b) / 2; }
if (MODE === 'walk') {
  // in the page: steer by held keys (W/A/S/D key events, as a player's keyboard) along the planner's path to each place
  await page.evaluate(() => {
    const down = new Set(), set = want => { for (const k of ['KeyW', 'KeyA', 'KeyS', 'KeyD']) { const on = want.includes(k); if (on && !down.has(k)) { window.dispatchEvent(new KeyboardEvent('keydown', { code: k, key: k.slice(3).toLowerCase(), bubbles: true })); down.add(k); } else if (!on && down.has(k)) { window.dispatchEvent(new KeyboardEvent('keyup', { code: k, key: k.slice(3).toLowerCase(), bubbles: true })); down.delete(k); } } };
    window.__sh1walk = (tx, tz, near, maxMs) => new Promise(res => {
      const t0 = performance.now(); let plan = window.__vlTestNav(tx, tz, near), path = plan.ok ? plan.path.slice() : [], best = 1e9, bestAt = t0, replans = 0;
      if (!plan.ok) { res({ ok: false, why: plan.reason }); return; }
      const step = () => {
        const S = window.__arcade.snapshot(), p = S.position, b = S.view.yaw;
        const dEnd = Math.hypot(p[0] - tx, p[2] - tz);
        if (dEnd <= near || !path.length) { set([]); res({ ok: dEnd <= near + .6, d: +dEnd.toFixed(2), ms: Math.round(performance.now() - t0), replans }); return; }
        if (performance.now() - t0 > maxMs) { set([]); res({ ok: false, why: 'time', d: +dEnd.toFixed(2), at: p, replans }); return; }
        while (path.length > 1 && Math.hypot(p[0] - path[0][0], p[2] - path[0][1]) < .5) path.shift();
        if (dEnd < best - .3) { best = dEnd; bestAt = performance.now(); }
        else if (performance.now() - bestAt > 3000) { set([]); replans++; plan = window.__vlTestNav(tx, tz, near); path = plan.ok ? plan.path.slice() : []; best = dEnd; bestAt = performance.now(); if (replans > 4) { res({ ok: false, why: 'stuck', at: p, replans }); return; } }
        const w = path[0] ?? [tx, tz]; let wx = w[0] - p[0], wz = w[1] - p[2]; const l = Math.hypot(wx, wz) || 1; wx /= l; wz /= l;
        let pick = null, dot = -2;
        for (const dx of [-1, 0, 1]) for (const dz of [-1, 0, 1]) { if (!dx && !dz) continue; const n = Math.hypot(dx, dz), x = (dx * Math.cos(b) + dz * Math.sin(b)) / n, z = (-dx * Math.sin(b) + dz * Math.cos(b)) / n, d = x * wx + z * wz; if (d > dot) { dot = d; pick = [dx, dz]; } }
        set([pick[0] > 0 ? 'KeyD' : pick[0] < 0 ? 'KeyA' : '', pick[1] > 0 ? 'KeyS' : pick[1] < 0 ? 'KeyW' : ''].filter(Boolean));
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    });
  });
  for (const [name, x, z] of PLACES) {
    await page.evaluate(n => { window.__sh1.tag = n; }, name);
    const r = await page.evaluate(([x, z]) => window.__sh1walk(x, z, 1.5, 40000), [x, z]);
    const at = await page.evaluate(() => window.__arcade.snapshot().position.map(v => +v.toFixed(1)));
    console.log('SH1 leg', name, JSON.stringify(r), 'at', JSON.stringify(at));
    out.legs.push({ name, r, at });
    await page.waitForTimeout(1200);
    await page.screenshot({ path: `${h.OUT}/walk-${name}.png` });
  }
} else {
  // teleports: put him down at each place (the play camera's own pitch and zoom), 3 s each
  const P = snap0.view.pitch, Z = snap0.view.zoom;
  for (const [name, x, z] of [...PLACES, ['gate', -1.2, 53.8]]) {
    await page.evaluate(n => { window.__sh1.tag = n; }, name);
    const spot = await page.evaluate(([x, z]) => { const W = window.__arcade.walkable; for (let r = 0; r < 4; r += .25) for (let a = 0; a < 6.28; a += .4) { const px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (W(px, pz)) return [px, pz]; } return [x, z]; }, [x, z]);
    await page.evaluate(([x, z, p, zz]) => window.__arcade.pose(x, z, 0, p, zz, 0), [spot[0], spot[1], P, Z]);
    await page.waitForTimeout(3000);
    console.log('SH1 put', name, JSON.stringify(spot.map(v => +v.toFixed(1))));
    out.legs.push({ name, at: spot });
    await page.screenshot({ path: `${h.OUT}/put-${name}.png` });
  }
}
let profile = null; if (PROF) profile = (await cdpP.send('Profiler.stop')).profile;
const L = await page.evaluate(() => ({ long: window.__sh1.long, built: window.__sh1.built, programs: window.__vlDebug.renderer.info.programs.length, shadowPasses: window.__sh1.shadowPasses }));
out.long = L.long; out.built = L.built; out.shadowPasses = L.shadowPasses;
console.log('SH1 shadow passes', L.shadowPasses.length, JSON.stringify(L.shadowPasses.map(s => [s.t, s.ms, s.built])));
console.log('SH1 RESULT', MODE, JSON.stringify(page.viewportSize()), 'long frames', L.long.length, 'max', Math.max(0, ...L.long.map(x => x.d)), 'over 50:', L.long.filter(x => x.d > 50).length, 'programs built', L.built.reduce((a, b) => a + b.n, 0), 'total programs', L.programs);
for (const x of L.long) console.log('  long', x.tag, x.d, 'ms at', JSON.stringify(x.at), 'shadow', x.shadow, 'tex+', x.tex, 'geo+', x.geo, 'built', x.built, x.names.slice(0, 4).join(' | '));
if (profile) {   // samples inside each long frame: self time by function
  const nodes = new Map(profile.nodes.map(n => [n.id, n])), parent = new Map(); for (const n of profile.nodes) for (const c of n.children ?? []) parent.set(c, n.id);
  const times = []; let t = profile.startTime; for (const d of profile.timeDeltas) { t += d; times.push(t); }
  const toPage = us => profAt + (us - profile.startTime) / 1000;
  for (const x of L.long.filter(x => x.d > 50)) {
    const t1 = x.t, t0 = x.t - x.d, self = new Map(), stack = new Map(); let n = 0;
    profile.samples.forEach((id, i) => { const tp = toPage(times[i]); if (tp < t0 || tp > t1) return; n++; const nd = nodes.get(id), cf = nd.callFrame, k = (cf.functionName || '(anon)') + '@' + (cf.url.split('/').pop() || '') + ':' + cf.lineNumber; self.set(k, (self.get(k) ?? 0) + 1);
      // the nearest named caller in our code, for context
      let q = id, path = []; while (q && path.length < 4) { const c = nodes.get(q).callFrame; if (c.url.includes('/src/')) path.push((c.functionName || 'anon') + ':' + (c.url.split('/').pop() || '') + ':' + c.lineNumber); q = parent.get(q); }
      const pk = path.join(' < '); stack.set(pk, (stack.get(pk) ?? 0) + 1); });
    const top = [...self].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, v]) => k + ' ' + (v * .5).toFixed(0) + 'ms').join(' | ');
    const tops = [...stack].sort((a, b) => b[1] - a[1]).slice(0, 2).map(([k, v]) => (v * .5).toFixed(0) + 'ms ' + k).join(' || ');
    console.log('  PROF', x.tag, x.d, 'ms at', JSON.stringify(x.at), 'samples', n, ':', top, ' :: ', tops);
  }
  // all frames over 25 ms together, and all other frames together: where the time goes (self time and our-code stacks, ms)
  for (const [label, pick] of [['>25', x => x.d > 25], ['<=25', null]]) {
    const wins = pick ? L.long.filter(pick).map(x => [x.t - x.d, x.t]) : null; const self = new Map(), ours = new Map(); let n = 0;
    profile.samples.forEach((id, i) => { const tp = toPage(times[i]); const inLong = L.long.some(x => x.d > 25 && tp >= x.t - x.d && tp <= x.t);
      if (pick ? !inLong : inLong) return; if (!pick && tp < (L.long[0]?.t ?? 0) - 1e9) return; n++;
      const nd = nodes.get(id), cf = nd.callFrame, k = (cf.functionName || '(anon)') + '@' + (cf.url.split('/').pop() || '') + ':' + cf.lineNumber; self.set(k, (self.get(k) ?? 0) + 1);
      let q = id; const seenK = new Set(); while (q) { const c = nodes.get(q).callFrame; if (c.url.includes('/src/') || c.url.includes('/kit/')) { const kk = (c.functionName || 'anon') + '@' + (c.url.split('/').pop() || '') + ':' + c.lineNumber; if (!seenK.has(kk)) { seenK.add(kk); ours.set(kk, (ours.get(kk) ?? 0) + 1); } } q = parent.get(q); } });
    console.log('PROFSUM', label, 'samples', n, 'self:', [...self].sort((a, b) => b[1] - a[1]).slice(0, 14).map(([k, v]) => k + ' ' + (v * .5).toFixed(0)).join(' | '));
    console.log('PROFSUM', label, 'inclusive ours:', [...ours].sort((a, b) => b[1] - a[1]).slice(0, 24).map(([k, v]) => k + ' ' + (v * .5).toFixed(0)).join(' | '));
  }
}
for (const b of L.built) console.log('  built', b.t, b.d, 'ms', b.n, JSON.stringify(b.who), b.names.slice(0, 4).join(' | '));
console.log('SH1 END warm', JSON.stringify(await page.evaluate(() => ({ shadowWarm: window.__vlShadowWarm ?? null, gate: window.__vlGate?.stats ?? null }))));
console.log('SH1 parallel compile', await page.evaluate(() => !!window.__vlDebug.renderer.getContext().getExtension('KHR_parallel_shader_compile')));
if (errs.length) console.log('SH1 page errors', errs.slice(0, 5));
writeFileSync(h.OUT + '/sh1.json', JSON.stringify(out, null, 1));
await h.finish();
