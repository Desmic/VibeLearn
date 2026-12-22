// Task SW2 (from gl1-blocks.mjs): are the words he drops readable? The Warden's scene by its shortcut (`&run=warden`) to its end; then
// "bridge" (the first drop, its own shot), and from the player's own view after short turns "kite", "lantern", "moon", "dolphin", and
// after a walk on "spoon", "garden". Stills through each drop; at each, for the newest word: each letter's box on screen (share of
// the view), whether it is cut by the frame, stands behind him, or lies under a painted line; and once a word the cost.
//   SW2_OUT=quality/sw2/s0-blocks-844 node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir>
//     --extra "&film=0&run=warden" --wait 500 --script tools/probes/sw2-blocks.mjs      (SW2_WORDS=bridge,kite: only these)
import { writeFileSync, mkdirSync } from 'node:fs';
export default async (h, page) => {
  const OUT = process.env.SW2_OUT || h.OUT, log = []; mkdirSync(OUT, { recursive: true });
  const only = (process.env.SW2_WORDS || '').split(',').filter(Boolean), want = w => !only.length || only.includes(w);
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlPlay, null, { timeout: 120000 });
  await page.waitForFunction(() => window.__vlRun.phase === 'after', null, { timeout: 150000 }).catch(() => console.log('NO AFTER'));
  await page.waitForTimeout(4000);
  const look = n => page.evaluate(n => { const D = window.__vlDebug, V = D.THREE.Vector3, cam = D.camera, z = window.__arcade.snapshot().position, HW = window.__vlHudWorld; cam.updateMatrixWorld();
    const host = document.querySelector('canvas.air-letters')?.parentElement ?? document.body, W = host.clientWidth, H = host.clientHeight, all = [];
    D.scene.traverse(o => { if (/^letter-block-/.test(o.name)) all.push(o); });
    const px = p => { const s = p.clone().project(cam); return [(s.x * .5 + .5) * W, (-s.y * .5 + .5) * H, s.z]; };
    const up = new V(0, 1, 0).applyQuaternion(cam.quaternion), rt = new V(1, 0, 0).applyQuaternion(cam.quaternion);
    const zf = px(new V(z[0], z[1], z[2])), zt = px(new V(z[0], z[1] + 1.8, z[2])), zr = px(new V(z[0], z[1] + 1, z[2]).addScaledVector(rt, .3)), hw = Math.abs(zr[0] - zf[0]), zd = Math.hypot(cam.position.x - z[0], cam.position.z - z[2]);
    const zb = [zf[0] - hw, zt[1], zf[0] + hw, zf[1]];
    const lines = (HW?.air?.drawn ?? []).filter(d => d.alpha > .1).map(d => ({ key: d.key, text: HW.air.textOf(d.key), box: [d.box.x0, d.box.y0, d.box.x1, d.box.y1].map(Math.round) }));
    const hit = (a, b) => a[2] > b[0] && a[0] < b[2] && a[3] > b[1] && a[1] < b[3];
    const bs = all.slice(-n).map(o => { const p = o.getWorldPosition(new V()), c = px(p), e = px(p.clone().addScaledVector(rt, .28)), r = Math.abs(e[0] - c[0]) * o.scale.x, b = [c[0] - r, c[1] - r, c[0] + r, c[1] + r].map(Math.round), f = [];
      if (c[2] > 1 || b[0] < 0 || b[1] < 0 || b[2] > W || b[3] > H) f.push('cut');
      if (hit(b, zb) && Math.hypot(p.x - cam.position.x, p.z - cam.position.z) > zd) f.push('him');
      if (lines.some(l => hit(b, l.box))) f.push('line');
      return { ch: o.name.slice(13), b, f: f.join('+'), dist: +p.distanceTo(cam.position).toFixed(2), scale: +o.scale.x.toFixed(2), walk: window.__arcade.walkable(p.x, p.z) }; });
    return { zip: z.map(v => +v.toFixed(2)), zb: zb.map(Math.round), view: window.__arcade.snapshot().view, cam: cam.position.toArray().map(v => +v.toFixed(2)), old: all.length - n, lines, order: [...bs].sort((a, b) => a.b[0] - b.b[0]).map(b => b.ch).join(''), blocks: bs }; }, n);
  const cost = () => page.evaluate(() => new Promise(res => { const HW = window.__vlHudWorld, med = a => a.sort((x, y) => x - y)[a.length >> 1];
    const run = f => { const s = []; for (let i = 0; i < 9; i++) { const t = performance.now(); for (let k = 0; k < 20; k++) f(); s.push((performance.now() - t) / 20); } return +med(s).toFixed(4); };
    const out = { avoidMs: run(() => HW.avoidNow()), drawMs: run(() => HW.draw()), playTickMs: run(() => window.__vlPlay.tick(0)), freshMs: window.__vlPlay.freshWord ? run(() => window.__vlPlay.freshWord()) : null, dropMs: window.__vlPlay.dropCost ?? null };
    const f = []; let t0 = performance.now(); const F = t => { f.push(t - t0); t0 = t; if (f.length < 40) requestAnimationFrame(F); else res({ ...out, frameMs: +med(f).toFixed(2) }); }; requestAnimationFrame(F); }));
  const drop = async (word, at, measure = false) => { if (!want(word)) return;
    const ms0 = await page.evaluate(w => { const t = performance.now(); window.__vlDream.send(w); return +(performance.now() - t).toFixed(1); }, word), t0 = Date.now(); console.log(word, 'send took', ms0, 'ms');
    for (const s of at) { const ms = s * 1000 - (Date.now() - t0); if (ms > 0) await page.waitForTimeout(ms); const f = `${OUT}/${word}-${String(s).replace('.', '_')}.png`; await page.screenshot({ path: f }); const L = await look(word.length); if (s === at[0]) { const g = await page.evaluate(() => window.__sw2dbg); if (g) writeFileSync(OUT + '/dbg-' + word + '.json', JSON.stringify(g)); } log.push({ word, at: s, f, ms0, ...L });
      console.log(word, s, 'order', L.order, '| faults', L.blocks.filter(b => b.f).map(b => b.ch + ':' + b.f).join(' ') || 'none', '| px', L.blocks[0] ? L.blocks[0].b[2] - L.blocks[0].b[0] : 0, '| off walk', L.blocks.filter(b => !b.walk).map(b => b.ch).join('') || '-', '| lines', JSON.stringify(L.lines)); }
    if (measure) { const c = await cost(); log.push({ word, cost: c }); console.log(word, 'cost', JSON.stringify(c)); } };
  const press = async (k, ms) => { await page.keyboard.down(k); await page.waitForTimeout(ms); await page.keyboard.up(k); await page.waitForTimeout(2500); };
  await drop('bridge', [.6, 1.4, 2.0, 3.2, 4.5]);
  await page.waitForTimeout(3000);
  await press('d', 450); await drop('kite', [1.2, 3.0], true);
  await page.waitForTimeout(1500); await press('a', 700); await drop('lantern', [1.2, 3.0], true);
  await page.waitForTimeout(2500); await press('w', 700); await drop('moon', [1.2, 3.0]);
  await page.waitForTimeout(2500); await press('d', 900); await drop('dolphin', [1.2, 3.0]);
  await page.waitForTimeout(2500); await press('w', 1500); await drop('spoon', [1.2, 3.0]);
  await page.waitForTimeout(2500); await press('a', 1200); await drop('garden', [1.2, 3.0]);
  writeFileSync(OUT + '/blocks.json', JSON.stringify(log, null, 1));
};
