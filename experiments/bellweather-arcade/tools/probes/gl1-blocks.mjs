// Task GL1 item 4: the letter blocks after the loss (AV3 blocks150: BRIDGE read EGDIRB, "long" and its pink streamer across
// the shot, the last block in Zip). The Warden's scene by its shortcut (`&run=warden`), watched to its end; then, where the
// scene left him, he says "bridge" (the first drop, held by its own shot), and later, from the player's camera after a turn,
// "kite" and "lantern". Stills through each drop; at each, the blocks' letters in the order they stand across the screen (left
// to right), whether any block is within .5 m of him, and whether each stands on walkable ground.
//   node tools/probes/pf2look.mjs --live 1 --viewport 844x390 --input touch --root <out> --out <dir> --extra "&film=0&run=warden"
//     --wait 500 --script tools/probes/gl1-blocks.mjs
import { writeFileSync } from 'node:fs';
export default async (h, page) => {
  const OUT = h.OUT, log = [];
  await page.waitForFunction(() => !!window.__vlRun && !!window.__vlPlay, null, { timeout: 120000 });
  await page.waitForFunction(() => window.__vlRun.phase === 'after', null, { timeout: 150000 }).catch(() => console.log('NO AFTER'));
  await page.waitForTimeout(4000);
  const look = () => page.evaluate(() => { const D = window.__vlDebug, cam = D.camera, z = window.__arcade.snapshot().position, W = window.__arcade.walkable; cam.updateMatrixWorld();
    const bs = []; D.scene.traverse(o => { if (/^letter-block-/.test(o.name)) { const p = o.getWorldPosition(new D.THREE.Vector3()), s = p.clone().project(cam); bs.push({ ch: o.name.slice(13), x: +s.x.toFixed(3), on: s.z < 1 && Math.abs(s.x) < 1.05 && Math.abs(s.y) < 1.05, near: +Math.hypot(p.x - z[0], p.z - z[2]).toFixed(2), walk: W(p.x, p.z), y: +p.y.toFixed(2) }); } });
    const words = []; D.scene.traverse(o => { if (o.isMesh && o.visible && /glyph|word/i.test(o.name || '')) { const p = o.getWorldPosition(new D.THREE.Vector3()); words.push([o.name, +p.distanceTo(cam.position).toFixed(1)]); } });
    return { zip: z.map(v => +v.toFixed(2)), cam: cam.position.toArray().map(v => +v.toFixed(2)), order: bs.filter(b => b.on).sort((a, b) => a.x - b.x).map(b => b.ch).join(''), blocks: bs, nearWords: words.filter(w => w[1] < 3).slice(0, 6) }; });
  const drop = async (word, name, at) => {
    await page.evaluate(w => window.__vlDream.send(w), word);
    const t0 = Date.now();
    for (const s of at) { const ms = s * 1000 - (Date.now() - t0); if (ms > 0) await page.waitForTimeout(ms); const f = `${OUT}/${name}-${String(s).replace('.', '_')}.png`; await page.screenshot({ path: f }); const L = await look(); log.push({ word, at: s, f, ...L }); console.log(word, s, 'order', L.order, 'near Zip', L.blocks.filter(b => b.near < .5).map(b => b.ch).join('') || '-', 'off walk', L.blocks.filter(b => !b.walk).map(b => b.ch).join('') || '-', 'near lens', JSON.stringify(L.nearWords)); }
  };
  await drop('bridge', 'bridge', [.15, .6, 1.2, 2.0, 3.2]);
  await page.waitForTimeout(3000);
  // a turn (a short press to the side), then from the player's own camera
  await page.keyboard.down('d'); await page.waitForTimeout(450); await page.keyboard.up('d'); await page.waitForTimeout(2500);
  await drop('kite', 'kite', [1.2, 3.0]);
  await page.keyboard.down('a'); await page.waitForTimeout(700); await page.keyboard.up('a'); await page.waitForTimeout(2500);
  await drop('lantern', 'lantern', [1.2, 3.0]);
  writeFileSync(OUT + '/blocks.json', JSON.stringify(log, null, 1));
};
