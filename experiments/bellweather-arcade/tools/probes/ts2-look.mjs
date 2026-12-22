// Task TS2: the thin place from eight places inside the closed shell, the wheel by the bells, the thud, the way out. A look run:
//   VL_LOOK=1 node tools/probes/ts2-look.mjs <build>/out <out dir> 844x390 places,wheel,thud,out
//   places  at eight places round the court (0 at the thin place, then every 45 degrees): the view as he arrives, the view turned to the
//           thin place, and where the opening falls in the picture (px of its foot, its middle, its top)
//   wheel   the flower looked at, the wheel, the bell looked at, the wheel (AV4-B11, AV4-B12)
//   thud    a heavy thing at the thin place, asked again (CR2-05)
//   out     bell said at the thin place: from shut in to out
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'places'] = process.argv.slice(2), DO = todo.split(','), C = [.3, 2.6], R = 6.2, SEAM = -.8;
const back = await takeLock('ts2'); let g;
try {
  g = await openGame({ root, out, size, query: { film: 0, run: 'warden' } });
  const { page, ev, wait } = g, ang = (a, r) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r], vp = page.viewportSize();
  await g.until('scene', () => window.__vlRun.phase === 'scene', 40000); await g.until('after', () => window.__vlRun.phase === 'after', 150000);
  if (DO.includes('close')) await g.strip('closing', 8, 350);
  await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 12000); await wait(600); await g.still('closed');
  const where = () => ev(([x, z, w, h]) => { const c = window.__vlDebug.camera, y0 = window.__arcade.snapshot().position[1], f = y => { const v = c.position.clone().set(x, y0 + y, z).project(c); return v.z > 1 ? 'behind' : [Math.round((v.x * .5 + .5) * w), Math.round((-v.y * .5 + .5) * h)].join(); };
    const z0 = window.__arcade.snapshot().position; return { foot: f(0), mid: f(1.3), top: f(2.45), zip: [z0[0], z0[2]].map(v => +v.toFixed(1)).join(), lens: c.position.toArray().map(v => +v.toFixed(1)).join(), back: +Math.hypot(c.position.x - z0[0], c.position.z - z0[2]).toFixed(1) }; }, [...ang(SEAM, R), vp.width, vp.height]);
  if (DO.includes('places')) for (let i = 0; i < 8; i++) { const a = SEAM + i * Math.PI / 4; await g.goTo(...ang(a, i ? 4.4 : 4.0), 9000); await wait(500); await g.still(`p${i}-arrive`); g.log('PLACE', i, 'arrived', await where());
    await g.lookAt(...ang(SEAM, R)); await wait(900); await g.still(`p${i}-turned`); g.log('PLACE', i, 'turned', await where()); }
  if (DO.includes('wheel')) { const has = id => ev(id => window.__vlPlay.pieces.pieces.some(p => p.id === id), id), front = () => ev(() => window.__vlPlay.pieces.wheel.front?.id ?? null);
    const look = async (id, x, z, from) => { if (!(await has(id))) await g.goTo(...from, 9000); if (!(await has(id))) await g.face(x, z); for (let i = 0; i < 30 && !(await has(id)); i++) { if (i === 12) await g.lookAt(x, z); await wait(80); } g.log(id, await has(id), await ev(() => window.__vlPlay.pieces.pieces.filter(p => p.kind !== 'word').map(p => p.id))); for (let i = 0; i < 6; i++) { await g.still('got-' + id); await wait(120); } await wait(700); };
    const isOpen = () => ev(() => window.__vlPlay.pieces.wheel.isOpen);
    const open = async n => { for (let i = 0; i < 5 && !(await isOpen()); i++) { await page.keyboard.down('Space'); await wait(560); await page.keyboard.up('Space'); await wait(80); } for (let i = 0; i < 5; i++) { await g.still('wheel-' + n); g.log('open', await isOpen(), 'front', await front()); await wait(120); } };
    const shut = async () => { if (await isOpen()) await page.keyboard.press('Escape'); await wait(600); };
    await look('pic-flower', -3.35, 4.3, [-1.4, 3.6]); await open('flower'); await shut();
    await look('pic-bell', 1.25, -2.1, [1.3, 1.0]); await open('bell'); await ev(() => window.__vlPlay.pieces.pick('pic-bell')); await wait(900); await g.still('wheel-row'); await wait(1500); await g.still('wheel-row'); await shut(); await g.still('shut'); }
  // (REMOTE: his words are given back to him behind the closed shell, so that a heavy thing can be made there at all)
  if (DO.includes('thud')) { await g.goTo(...ang(SEAM, 3.9), 9000); await g.face(...ang(SEAM, 9)); await ev(() => window.__vlPlay.regain()); await wait(400);
    const T = () => ev(() => ({ thuds: window.__vlPlay.trap.thuds, shell: window.__vlPlay.trap.state, things: window.__vlPlay.things.map(t => [t.word, t.props.weight, t.at.join()]) }));
    for (let i = 0; i < 3; i++) { await g.say('rock'); await wait(6500); await g.still('rock'); g.log('thud', i, await T()); } g.log('barks', await ev(() => window.__vlGuide.barked)); }
  if (DO.includes('out')) { await g.goTo(...ang(SEAM, 5.0), 9000); await wait(3000); await g.goTo(3.6, 3.0); await wait(8500); await g.still('gardener'); await g.goTo(...ang(SEAM, 4.6), 9000); await wait(600); await g.note('at the thin place'); await g.still('at-seam');
    for (let i = 0; i < 3 && !(await ev(() => ['opening', 'open'].includes(window.__vlPlay.trap.state))); i++) { await g.say('bell'); await g.until('it opens', () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 6000); }
    await g.strip('opening', 9, 380); await wait(1500); await g.still('out'); await g.goTo(1.7, -2.9, 9000); await wait(600); await g.still('north'); await g.note('out'); }
} catch (e) { console.error(e); } finally { await g?.close(); back(); process.exit(0); }
