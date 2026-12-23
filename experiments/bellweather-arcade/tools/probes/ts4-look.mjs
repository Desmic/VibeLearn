// Task TS4: the shell and the seal meet a player who is ahead of them. A look run (muted, landscape):
//   VL_LOOK=1 node tools/probes/ts4-look.mjs <build>/out <out dir> 844x390 early,places,wheel,far | seal
//   early   shut in, he says "bell" by the thin place before anyone has lent it: the letters, the gardener, and his guess coming true
//   far     the same from the far side of the court, then the walk to the thin place
//   places  at eight places round the court: the view as he arrives, the view turned to the thin place
//   wheel   the wheel by the bells: nothing large on a passer-by's face (they are set behind it: REMOTE)
//   seal    (alone) the seal with the door touched again and again in the third exchange
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'early'] = process.argv.slice(2), C = [.3, 2.6], R = 6.2, SEAM = -.8;
// several games one after another in one turn of the lock: forming,places,late+morning,face+seal (each its own folder under <out>)
const back = await takeLock('ts4');
for (const [part, group] of todo.split('+').entries()) { let g; const DO = group.split(',');
try {
  const only = DO.includes('seal'), am = DO.includes('morning'); g = await openGame({ root, out: todo.includes('+') ? `${out}/${part}-${DO[0]}` : out, size, query: only ? { film: 0, pf3: 'seal' } : am ? { film: 0 } : { film: 0, run: 'warden' } });
  const { page, ev, wait } = g, ang = (a, r) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
  if (only) {
    await wait(3500); const S = () => ev(() => { const s = window.__vlPlay.seal; return { state: s.state, ex: s.exchange, last: s.duel?.last ?? null, said: s.duel?.said ?? 0, losses: s.losses }; });
    const till = async (f, max) => { for (let t = 0; t < max; t += 300) { const s = await S(); if (f(s)) return s; await wait(300); } return S(); };
    await g.goTo(2.5, -41.4, 9000);
    for (let i = 0; i < 12 && (await S()).state !== 'won'; i++) {
      if (['waiting', 'lost'].includes((await S()).state)) await g.goTo(2.5, -41.4, 6000);
      const s0 = await till(s => ['exchange', 'won'].includes(s.state), 20000); if (s0.state !== 'exchange') continue; g.log('exchange', s0);
      if (s0.ex === 1) { await g.goTo(4.6, -43.8, 5000); await g.touchWord('sleeper'); await till(s => s.last === 'will' || s.state !== 'exchange', 12000); await g.sayGhost('rest'); await till(s => s.state !== 'exchange', 15000); }
      else { await g.goTo(.9, -44.4, 5000); let n = 0; const words = []; for (let last = -1, t = 0; t < 100000 && (await S()).state === 'exchange'; t += 900) { await g.touchWord('door'); n++; const s = await S(); if (s.said !== last) { last = s.said; words.push(s.last); await g.still(`ex${s0.ex}-w${s.said}`); } await wait(900); } g.log('door touched', n, 'times; it said', words); }
      g.log('exchange ends', await S()); await g.still(`ex${s0.ex}-end`);
    }
    await g.until('seal open', () => window.__vlPlay.seal.state === 'won', 8000); await wait(3000); await g.still('won');
  } else {
    if (am) { await wait(3000); await g.say('a red kite'); await wait(9000); }   // (the level opens with his line up: it took the keys)
    else {
    await g.until('scene', () => window.__vlRun.phase === 'scene', 40000); await g.until('after', () => window.__vlRun.phase === 'after', 150000);
    if (DO.includes('forming')) { await g.until('closing', () => window.__vlPlay.trap.state === 'closing', 14000); for (let i = 0; i < 12 && await ev(() => window.__vlPlay.trap.state === 'closing'); i++) { await g.still('forming'); await wait(200); } }
    await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 14000); await wait(600); await g.still('closed'); }
    const st = () => ev(() => { const p = window.__vlPlay; return { shell: p.trap.state, things: p.things.map(t => t.word + '@' + t.at.join()), lent: p.borrowed.map(b => b[0]), letters: p.blocks.length, gardener: window.__vlGuide.barkOf('Gardener') }; });
    // (BP1-D5) the fact a waiting player leaves for others to read: it climbs while nothing is touched, and any key takes it back to 0
    if (DO.includes('waits')) { const F = () => ev(() => { const f = window.__vlShell; return { waited: +f.waited.toFixed(1), shut: f.shut, thin: f.thin.toArray().map(v => +v.toFixed(1)), bell: f.bell.toArray().map(v => +v.toFixed(1)), things: window.__vlPlay.things.length }; });
      for (let i = 0; i < 8; i++) { g.log('WAITS', await F()); await wait(9000); } await g.still('waited'); await page.keyboard.press('KeyW'); g.log('WAITS after a key', await F()); }
    if (DO.includes('places')) for (let q = 0; q < (DO.includes('thrice') ? 3 : 1); q++) for (let i = 0; i < 8; i++) { const a = SEAM + i * Math.PI / 4; await g.goTo(...ang(a, i ? 4.4 : 4.0), 9000); await wait(500); await g.still(`p${i}-arrive`); await g.lookAt(...ang(SEAM, R)); await wait(900); await g.still(`p${i}-turned`); }
    if (DO.includes('wheel')) { const isOpen = () => ev(() => window.__vlPlay.pieces.wheel.isOpen); await g.goTo(1.3, 1.0, 9000); await g.lookAt(1.25, -2.1); await wait(1500);
      for (let i = 0; i < 5 && !(await isOpen()); i++) { await page.keyboard.down('Space'); await wait(560); await page.keyboard.up('Space'); await wait(80); }
      g.log('wheel open', await isOpen()); await wait(1200);
      for (let i = 0; i < 6; i++) { await g.still('wheel'); await wait(900); }
      await page.keyboard.press('Escape'); await wait(500); }
    // (the ordinary way: the gardener is heard first, then the bell; her page is still unread when the shell lifts)
    // (he stands at the thin place but looks the other way: the bell is made far from it, and must be drawn in)
    if (DO.includes('away')) { await g.goTo(3.6, 3.0); g.log('LENT', await g.until('lent', () => window.__vlPlay.borrowed.length > 0, 25000)); await wait(3500); await g.goTo(...ang(SEAM, 4.1), 9000); await g.lookAt(-1.5, 2.6); await g.still('away'); await g.say('bell');
      for (let i = 0; i < 14; i++) { await g.still('away'); g.log('  AWAY', await ev(() => ({ shell: window.__vlPlay.trap.state, zip: window.__arcade.snapshot().position.map(v => +v.toFixed(1)), things: window.__vlPlay.things.map(t => t.word + '@' + t.at.join()) }))); await wait(350); } }
    // (TS4-R1) an older single thing stands at the thin place already; (TS4-R4) the bell lands beyond reach. Where everything is, and how near what slides comes to him and to others
    const near = () => ev(() => { const P = window.__vlPlay, z = window.__arcade.snapshot().position, ps = []; window.__vlDebug.scene.traverse(x => { if (x.userData.person && x.visible) { const e = x.matrixWorld.elements; ps.push([e[12], e[14]]); } });
      return { shell: P.trap.state, zip: z.map(v => +v.toFixed(1)), things: P.things.map(t => { const [x, , w] = t.at; return [t.word, +x.toFixed(2), +w.toFixed(2), 'zip', +Math.hypot(x - z[0], w - z[2]).toFixed(2), 'folk', +Math.min(...ps.filter(q => Math.hypot(q[0] - z[0], q[1] - z[2]) > .1).map(q => Math.hypot(x - q[0], w - q[1]))).toFixed(2)].join(' '); }) }; });
    // (BP1-D3) nothing of his yet: a hold opens no empty ring, and Enter still opens his line
    if (DO.includes('empty')) { const W = () => ev(() => ({ pieces: window.__vlPlay.pieces.pieces.length, wheel: window.__vlPlay.pieces.wheel.isOpen, busy: window.__vlWheel.busy, line: !!document.activeElement?.matches('input,textarea') }));
      g.log('EMPTY before', await W()); await page.keyboard.down('Space'); await wait(480); await g.still('empty-held'); g.log('EMPTY held', await W()); await wait(120); await g.still('empty-held'); await page.keyboard.up('Space'); await wait(500); g.log('EMPTY after', await W());
      await page.keyboard.press('Enter'); await wait(400); await page.keyboard.type('help', { delay: 90 }); await wait(300); g.log('EMPTY typed', await W()); await g.still('empty-typed'); await page.keyboard.press('Enter'); await wait(2500); await g.still('empty-said'); g.log('EMPTY said', await st()); }
    if (DO.includes('older') || DO.includes('beyond')) { const older = DO.includes('older'); if (older) { await g.goTo(-1.4, 3.6, 9000); g.log('FLOWER', await g.lookAt(-3.35, 4.3, () => window.__vlPlay.pieces.pieces.some(p => p.id === 'pic-flower'))); } await g.goTo(3.6, 3.0); g.log('LENT', await g.until('lent', () => window.__vlPlay.borrowed.length > 0, 25000)); await wait(3500);
      await g.goTo(...ang(SEAM, older ? 3.6 : 2.8), 9000); await g.lookAt(...ang(older ? SEAM : SEAM + Math.PI, R)); await wait(600);
      if (older) { await g.setRow('pic-flower'); await wait(4200); await g.still('older-first'); g.log('  OLDER', await near()); }
      await g.still('before'); await g.say('bell'); for (let i = 0; i < 40; i++) { if (i % 3 === 0 && i < 34) await g.still(older ? 'older' : 'beyond'); g.log('  NEAR', await near()); await wait(180); }
      await g.goTo(1.7, -3.4, 9000); await wait(500); await g.still('north'); g.log('  NEAR', await near()); }
    if (DO.includes('late')) { await g.goTo(3.6, 3.0); g.log('LENT', await g.until('lent', () => window.__vlPlay.borrowed.length > 0, 25000)); await wait(3500); await g.goTo(...ang(SEAM, 4.1), 9000); await g.lookAt(...ang(SEAM, R)); await g.still('late'); await g.say('bell');
      for (let i = 0; i < 16; i++) { await g.still('late'); g.log('  LATE', await ev(() => ({ shell: window.__vlPlay.trap.state, page: window.__vlPlay.page, zip: window.__arcade.snapshot().position.map(v => +v.toFixed(1)), things: window.__vlPlay.things.map(t => t.word + '@' + t.at.join()) }))); await wait(450); }
      await g.goTo(1.7, -3.4, 9000); await g.still('north'); }
    // TS2-D6 (REMOTE: a bystander is stood behind the wheel's top piece, 3 m past him, so that the case is there to see)
    if (DO.includes('face')) { const isOpen = () => ev(() => window.__vlPlay.pieces.wheel.isOpen); await g.goTo(1.3, 1.0, 9000); await g.lookAt(1.25, -2.1); await wait(1500);
      for (let i = 0; i < 5 && !(await isOpen()); i++) { await page.keyboard.down('Space'); await wait(560); await page.keyboard.up('Space'); await wait(80); } await wait(1200); await g.still('face-none');
      const where = () => ev(() => { const W = window.__vlPlay.pieces.wheel, c = window.__vlDebug.camera, h = document.querySelector('canvas').getBoundingClientRect(), px = o => { const v = o.getWorldPosition(c.position.clone()).project(c); return [Math.round((v.x * .5 + .5) * h.width), Math.round((-v.y * .5 + .5) * h.height)]; };
        const top = W.root.children.filter(x => x.name.startsWith('piece-') && x.visible).sort((a, b) => b.scale.x - a.scale.x)[0], p = window.__vlLife.person('canopy'); return { front: W.front?.id, pane: top && px(top), size: Math.round(W.layout.piece), face: px(p.head), head: W.layout.head.map(Math.round) }; });
      g.log('FACE before', await where());
      g.log('REMOTE a bystander stood behind the top piece', await ev(() => { const W = window.__vlPlay.pieces.wheel, c = window.__vlDebug.camera, top = W.root.children.filter(x => x.name.startsWith('piece-') && x.visible).sort((a, b) => b.scale.x - a.scale.x)[0], d = top.getWorldPosition(c.position.clone()).sub(c.position), z = window.__arcade.snapshot().position, p = window.__vlLife.person('canopy');
        const k = (Math.hypot(z[0] - c.position.x, z[2] - c.position.z) + 3) / Math.hypot(d.x, d.z); p.root.position.set(c.position.x + d.x * k, z[1], c.position.z + d.z * k); const y = p.root.position.y; let head = p.head.getWorldPosition(c.position.clone()); p.root.position.y += c.position.y + d.y * k - (head.y - 0); p.root.updateMatrixWorld(true); return [y, p.root.position.y]; }));
      for (let i = 0; i < 4; i++) { await wait(700); await g.still('face'); g.log('FACE', await where()); } await page.keyboard.press('Escape'); await wait(500); }
    if (DO.includes('early') || DO.includes('far')) { const far = DO.includes('far');
      await (far ? g.goTo(...ang(SEAM + Math.PI, 3.6), 9000) : g.goTo(...ang(SEAM, 4.4), 9000));
      // (a walk that ends short proves nothing about the thin place: go round by the gardener's side, else stop the run)
      const short = () => ev(([x, z]) => { const p = window.__arcade.snapshot().position; return Math.hypot(p[0] - x, p[2] - z); }, ang(SEAM, 4.4));
      if (!far) for (const via of [[3.6, 3.0], [-.4, .4], [1.3, 1.0]]) { if (await short() < 1.2) break; await g.goTo(...via, 9000); await g.goTo(...ang(SEAM, 4.4), 9000); }
      if (!far && await short() >= 1.2) throw new Error('STOPPED: he never reached the thin place, so this run shows nothing about it');
      await g.lookAt(...ang(SEAM, R)); await wait(800); await g.still('before'); g.log('BEFORE', await st());
      await g.say('bell'); for (let i = 0; i < 26; i++) { await g.still('early'); g.log('  ', await st()); if (['opening', 'open'].includes((await st()).shell)) break; await wait(550); }
      if (far) { await g.goTo(...ang(SEAM, 4.4), 9000); await g.say('bell'); await wait(4000); await g.still('far-then'); g.log('FAR', await st()); }
      // (AV5 B13) what comes next, never behind the bell: her page, its words, the way north
      const pg = () => ev(() => ({ page: window.__vlPlay.page, zip: window.__arcade.snapshot().position.map(v => +v.toFixed(1)), things: window.__vlPlay.things.map(t => t.word + '@' + t.at.join()) }));
      for (let i = 0; i < 9; i++) { await g.still('after'); g.log('  AFTER', await pg()); await wait(500); }
      await g.goTo(2.4, -2.6, 9000); await g.still('way'); await g.goTo(1.7, -3.4, 9000); await wait(500); await g.still('north'); g.log('END', await st(), await pg()); }
  }
} catch (e) { console.error(e); } finally { await g?.close(); }
}
back(); process.exit(0);
