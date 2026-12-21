// Task GL1 item 2: does any body's hips jump for one step and come back (Astra's AV3 seat 341: .731, .959, .731)?
// The run's play time held, then stepped by the game's own simulate() in 0.05 s steps for GL1_SECS game seconds; after every
// step every visible Hips bone's world position is read. A jump: a move of more than .15 m in one step (for the tree sitter a still is
// taken at once, the lens kept where it is); a spike: a jump that comes back within six steps (people off the lens are posed at 5-10 Hz).
// The tree sitter (floorB) is pushed through her repertoire meanwhile (nextIs, as AV3 did), and the other seated, leaning and
// on-the-ground people run their own. Writes hips.json (spikes, jumps, floorB's acting each step).
//   node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir> --extra "&film=0"
//     --wait 500 --script tools/probes/gl1-hips.mjs
import { writeFileSync } from 'node:fs';
export default async (h, page) => {
  const OUT = h.OUT, SECS = +(process.env.GL1_SECS ?? 60);
  await page.waitForFunction(() => !!window.__vlLife && !!window.__vlRun, null, { timeout: 120000 });
  await page.waitForTimeout(+(process.env.GL1_SETTLE ?? 25000));
  // the lens on the tree seat (AN5's view)
  await page.evaluate(() => { window.__arcade.pose(6.5, 8.6, 0, .12, 4.6, 0); window.__arcade.frame([-4.4, 1.5, 2.6], [-5.9, .8, .9]); });
  await page.waitForTimeout(1500);
  await page.evaluate(() => window.__arcade.hold(true));
  await page.evaluate(() => window.__arcade.draw?.()); await page.screenshot({ path: OUT + '/hips-start.png' });
  const plan = (process.env.GL1_PLAN ?? '1:SitToStandM,5:StandToSitM,6.2:ChairSit+,11:ChairSit-,16:SitToStandM,20:StandToSitM,21:ChairSit+,26:ChairSit-,31:StoolLean,36:ChairSit+,41:ChairSit-,46:SitToStandM,50:StandToSitM,50.8:ChairSit+,55:ChairSit-').split(',').map(s => { const [t, c] = s.split(':'); return [+t, c]; });
  await page.evaluate(plan => {
    const D = window.__vlDebug, list = [];
    D.scene.traverse(o => { if (o.isBone && /(^|[:_])Hips$/.test(o.name)) { let n = [], q = o.parent; while (q && n.length < 3) { if (q.name && !q.isBone) n.push(q.name); q = q.parent; } list.push({ b: o, label: n.join('<') || o.uuid.slice(0, 6), prev: null, prev2: null }); } });
    window.__gl1 = { list, plan, pi: 0, s: 0, spikes: [], jumps: [], fbLog: [], fbNote: [], want: null };
  }, plan);
  const steps = Math.round(SECS / .05); let stills = 0;
  for (;;) {
    const r = await page.evaluate(steps => {
      const G = window.__gl1, D = window.__vlDebug, V = D.THREE.Vector3, fb = window.__vlLife.person('floorB'), fbHips = fb?.bones?.Hips;
      const vis = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
      while (G.s < steps) {
        const s = G.s++, t = s * .05;
        // a plan entry 'Clip+' (or 'Clip-'): asked again each step until the piece on carries an over-clip (or none)
        while (G.pi < G.plan.length && G.plan[G.pi][0] <= t) { const c = G.plan[G.pi][1], m = c.match(/^(.*?)([+-])?$/); G.want = m[2] ? { clip: m[1], over: m[2] === '+', until: t + 3 } : null; fb?.nextIs?.(m[1]); G.pi++; }
        if (G.want && fb) { const ok = fb.acting?.name === G.want.clip && (fb.overing ? G.want.over : !G.want.over); if (ok || t > G.want.until) { G.fbNote.push([s, 'want ' + G.want.clip + (G.want.over ? '+' : '-') + (ok ? ' got' : ' gave up')]); G.want = null; } else if (s % 5 === 0) fb.nextIs(G.want.clip); }
        window.__arcade.simulate(.05);
        let jumped = null;
        for (const L of G.list) { if (!vis(L.b)) { L.prev2 = L.prev = null; continue; } const p = L.b.getWorldPosition(new V());
          if (L.prev) { const d1 = p.distanceTo(L.prev); if (d1 > .15) { const j = { step: s, t: +t.toFixed(2), who: L.label, d: +d1.toFixed(3), from: L.prev.toArray().map(v => +v.toFixed(3)), to: p.toArray().map(v => +v.toFixed(3)) }; G.jumps.push(j); if (L.b === fbHips) jumped = j; } }
          // a spike: more than .15 m out in one step, and back to within a third of that of where it was inside six steps
          if (L.prev) { const d1 = p.distanceTo(L.prev); if (d1 > .15 && !L.out) L.out = { s, from: L.prev.clone(), d: d1 }; }
          if (L.out && s > L.out.s) { const back = p.distanceTo(L.out.from); if (back < L.out.d * .35) { G.spikes.push({ step: L.out.s, t: +(L.out.s * .05).toFixed(2), who: L.label, out: +L.out.d.toFixed(3), back: +back.toFixed(3), steps: s - L.out.s }); L.out = null; } else if (s - L.out.s > 6) L.out = null; }
          L.prev2 = L.prev; L.prev = p; }
        if (fbHips) { const p = fbHips.getWorldPosition(new V()); G.fbLog.push([s, fb.acting?.name ?? '-', fb.overing ?? '-', +p.y.toFixed(3), +p.z.toFixed(3), +fbHips.position.y.toFixed(3)]); }
        if (jumped) return jumped;
      }
      return null;
    }, steps);
    if (!r) break;
    console.log('  jump', JSON.stringify(r));
    if (stills++ < 8) { await page.evaluate(() => window.__arcade.draw?.()); await page.screenshot({ path: `${OUT}/jump-${String(r.step).padStart(4, '0')}.png` }); }
  }
  const res = await page.evaluate(() => { const G = window.__gl1; return { people: G.list.length, labels: G.list.map(L => L.label), spikes: G.spikes, jumps: G.jumps, fbNote: G.fbNote, fbLog: G.fbLog }; });
  for (const n of res.fbNote) console.log('  floorB', JSON.stringify(n));
  console.log('GL1HIPS people', res.people, 'spikes', res.spikes.length, 'jumps', res.jumps.length);
  for (const s of res.spikes.slice(0, 30)) console.log('  SPIKE', JSON.stringify(s));
  await page.evaluate(() => window.__arcade.draw?.()); await page.screenshot({ path: OUT + '/hips-end.png' });
  await page.evaluate(() => window.__arcade.hold(false));
  writeFileSync(OUT + '/hips.json', JSON.stringify(res, null, 1));
};
