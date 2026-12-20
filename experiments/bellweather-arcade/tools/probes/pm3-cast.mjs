// Task PM3: who stands where in each composed shot, and whether the casting's rules hold there (src/people/town-people.ts
// CASTING): for each view a picture and the real people in frame (model, tint, height, place on screen, distance), the
// pairs of one model side by side on screen or within 4 m that are not clearly different, and the old men in frame
// besides the elder. The morning: Zip placed by the court's people and left standing (the court's film comes in on them:
// the close shots); the film: sought to moments of boards 3, 4 and 5.
//   VL_DRAW=always bash tools/probes/pm3-run.sh tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch
//     --out quality/pm3/cast-morning --extra "&film=0" --script tools/probes/pm3-cast.mjs --where morning
//   (the film: --extra "&film=1" --where film)
import { writeFileSync } from 'node:fs';
export default async (h, page, arg) => {
  const where = arg('where', 'morning'), wait = ms => page.waitForTimeout(ms), only = arg('only', '');
  const census = () => page.evaluate(() => {
    const T = window.__vlDebug.THREE, cam = window.__vlDebug.camera, out = [], v = new T.Vector3(), s = new T.Vector3();
    cam.updateMatrixWorld(); const C = window.__vlCasting;
    const shown = o => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
    window.__vlDebug.scene.traverse(o => {
      const p = o.userData?.person; if (!p || p.root !== o || !p.who || !shown(o)) return;
      p.head.getWorldPosition(v); const d = v.distanceTo(cam.position); s.copy(v).project(cam);
      if (s.z > 1 || Math.abs(s.x) > 1.02 || Math.abs(s.y) > 1.1) return;
      const sc = o.getWorldScale(new T.Vector3()).y * (p.variant?.scale ?? 1), tint = p.variant?.tint ?? [0, 1, 1];
      out.push({ name: o.name, who: p.who, tint: tint.map(x => +x.toFixed(2)), size: +sc.toFixed(3), x: +s.x.toFixed(2), y: +s.y.toFixed(2), d: +d.toFixed(1), at: (w => [+w.x.toFixed(1), +w.z.toFixed(1)])(o.getWorldPosition(new T.Vector3())) });
    });
    return { cam: cam.position.toArray().map(x => +x.toFixed(2)), people: out.sort((a, b) => a.x - b.x), rules: C?.rules };
  });
  const faults = c => {
    const R = c.rules ?? { apart: 4, differ: { hue: .1, size: .05 }, oldMen: ['tuner', 'kiter'], oldMenPerShot: 1 }, f = [], P = c.people;
    const hue = (a, b) => { const d = Math.abs(a - b) % 1; return Math.min(d, 1 - d); };
    for (let i = 0; i < P.length; i++) for (let j = i + 1; j < P.length; j++) {
      const a = P[i], b = P[j]; if (a.who !== b.who || a.who === 'elder' || a.who === 'mira') continue;
      const side = Math.abs(a.x - b.x) < .3 && Math.abs(a.d - b.d) < 3, near = Math.hypot(a.at[0] - b.at[0], a.at[1] - b.at[1]) < R.apart;
      const clear = hue(a.tint[0], b.tint[0]) >= R.differ.hue - 1e-3 && Math.abs(a.size - b.size) / Math.max(a.size, b.size) >= R.differ.size * .9;
      if ((side || near) && !clear) f.push(`${a.who} ${a.name} and ${b.name}: ${side ? 'side by side' : 'within ' + R.apart + ' m'}, tints ${a.tint[0]}/${b.tint[0]}, sizes ${a.size}/${b.size}`);
    }
    const old = P.filter(p => R.oldMen.includes(p.who)); if (old.length > R.oldMenPerShot) f.push(`${old.length} old men: ${old.map(p => p.name).join(', ')}`);
    // (the supervisor's addition) any one grown face more than perShot times in the frame (children and the leads aside)
    const n = {}; for (const p of P) if (!['elder', 'mira', 'child'].includes(p.who)) n[p.who] = (n[p.who] ?? 0) + 1;
    for (const [w, k] of Object.entries(n)) if (k > (R.perShot ?? 2)) f.push(`${w} ${k} times in frame`);
    return f;
  };
  const report = [];
  const view = async (name, setup, settle = 2500) => {
    if (only && !only.split(',').includes(name)) return;
    await setup(); await wait(settle);
    const f = `${h.OUT}/${name}.png`; await page.screenshot({ path: f });
    const c = await census(), fl = faults(c);
    report.push({ name, ...c, faults: fl });
    console.log('VIEW', name, c.people.map(p => `${p.who}${p.tint[0] ? '~' + p.tint[0] : ''}@${p.x}/${p.d}m`).join(' '), fl.length ? 'FAULTS ' + fl.join(' | ') : 'ok');
  };
  await page.waitForFunction(() => !!window.__vlCourtScene, null, { timeout: 120000 });
  if (where === 'film') {
    await page.waitForFunction(() => !!window.__vlFilm?.playing, null, { timeout: 120000 });
    await wait(12000);   // every person's file in
    for (const t of (arg('times', '') || '21,24,28,32,36,37.8,39.5,42,45,47.5,50,53,56,57.6,58.5').split(',').map(Number))
      await view('film-' + String(t).replace('.', '_'), () => page.evaluate(t => window.__vlFilm.seek(t), t), 1800);
  } else {
    await wait(14000);
    const pose = (x, z, yaw, pitch = .2, zoom = 4, face) => () => page.evaluate(a => window.__arcade.pose(...a), [x, z, yaw, pitch, zoom, face ?? yaw]);
    // Zip as he wakes, looking north over the court; then standing by each of the court's people (the film comes in)
    await view('wake', pose(-1.2, 5.6, 0, .18, 4));
    await view('court-south', pose(-1.0, 2.6, 0, .2, 4));
    await view('court-west', pose(-1.6, 6.4, 1.82, .2, 4));
    await view('court-east', pose(.2, 3.0, -2.08, .2, 4));
    await view('close-child', pose(1.0, 5.9, -.78, .2, 4), 5000);
    await view('close-rider', pose(2.6, 2.4, -2.7, .2, 4), 5000);
    await view('close-friends', pose(-3.0, 5.6, 2.43, .2, 4), 5000);
    await view('close-bench', pose(-4.4, 6.0, 3.05, .2, 4), 5000);
    await view('close-glass', pose(-2.4, 3.4, 2.08, .2, 4), 5000);
    await view('outlook', pose(.9, -6.5, 0, .2, 4));
    await view('close-kid', pose(.9, -8.6, .54, .2, 4), 5000);
    await view('mira', pose(3.4, -8.4, -.6, .2, 4));
  }
  writeFileSync(`${h.OUT}/cast.json`, JSON.stringify(report, null, 1));
  console.log('FAULTS total', report.reduce((n, r) => n + r.faults.length, 0));
};
