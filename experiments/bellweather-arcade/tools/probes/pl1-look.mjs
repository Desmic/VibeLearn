// Task PL1: the play holds (docs/briefs/task-PL1.md). A look run, muted, landscape:
//   VL_LOOK=1 node tools/probes/pl1-look.mjs <build>/out <out dir> 844x390 <parts, in order, by commas>
// After the loss with no shell (?pf2=lost), the page read:
//   words    leaf, bell and star met where a player meets them     row   a star and a kite set in the wheel before the dark (CR3a-04)
//   dark     the bell at the dark                                  letters  "open the door" typed at the shut door (CR3a-01)
//   leaf     a leaf made at the shut door (CR3a-02a)               miss  a star made there: how many marks (CR3a-02b)
//   open     the bell opens the door                               cross a long word laid over the gap, the door open: it must still carry him
//   limit    thirty things, one after another: does he answer the last ones (CR3b-04)
// Alone:  shell  (?ag1=trap) a star left by the dark, the bell opens the shell: he walks up to the dark (CR3a-06)
//         ride   (?pf3=seal) a ride by the seal, and the Gate coming in the middle of it (CR3a-03)
//         aloud  (?run=warden) his words back, a row made with the wheel (CR3a-05)
//         enter  Enter and a word while the first making is shown (P09)     page  Mira's page caught by a bird among a cloud, lamps and a boat (P10); snag: by a tall thing
//         morning  bigger while it grows (CR3a-11), twelve birds (CR3a-12), the hidden bead (CR3a-07), the cancelled touch (CR3a-09), the catcher (CR3a-08)
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'words,dark,letters'] = process.argv.slice(2), DO = todo.split(',');
const back = await takeLock('pl1'); let g;
try {
  const alone = DO[0], Q = { shell: { film: 0, ag1: 'trap' }, ride: { film: 0, pf3: 'seal' }, aloud: { film: 0, run: 'warden' }, morning: { film: 0 }, enter: { film: 0 }, page: { film: 0 }, snag: { film: 0 }, limit: { film: 0 } }[alone] ?? { film: 0, pf2: 'lost' };
  g = await openGame({ root, out, size, query: Q }); const { page, ev, wait } = g;
  const st = () => ev(() => { const p = window.__vlPlay, a = window.__arcade.snapshot(), S = p.root.children.filter(c => c.isSprite); return { zip: a.position.map(v => +v.toFixed(2)), solved: p.problems.filter(x => x.solved).map(x => x.id + ':' + x.how), hop: p.hopping, ride: p.riding, marks: S.length, making: window.__vlZipV3?.body?.state?.().making, things: p.things.map(t => `${t.word}x${t.members}(${t.facts.count})@${t.at.join()}`).slice(-4), n: p.things.length, letters: p.blocks.length, met: p.met.join(' '), fallen: p.blocks.map(b => b[0]).join('') }; });
  const note = async l => g.log(l, await st());
  // his body's making, and the marks shown, watched every frame
  await ev(() => { const W = window.__pl1 = { makings: 0, marks: 0, faces: 0, top: 0 }; let m = false, seen = new Set(), z = window.__vlZipV3; void z;
    const tick = () => { const p = window.__vlPlay, now = !!(window.__vlZipV3?.skin?.making ?? window.__vlZipV3?.body?.state?.().making); if (now && !m) W.makings++; m = now; for (const c of p.root.children) if (c.isSprite && !seen.has(c.uuid)) { seen.add(c.uuid); W.marks++; } requestAnimationFrame(tick); }; tick(); });
  const W = () => ev(() => ({ ...window.__pl1 }));
  const watch = async (name, n, gap = 500) => { for (let i = 0; i < n; i++) { await g.still(`${name}${i}`); await note(name + i); await wait(gap); } };
  const readPage = async () => { await wait(400); await ev(() => window.__vlPlay.closeLine()); /* (the loss opens his say line by itself: letter keys would be written into it) */ const pg = await ev(() => window.__vlPlay.page.ground); await g.goTo(pg[0], pg[2], 9000); for (let i = 0; i < 40 && !(await ev(() => window.__vlPlay.page.state === 'read')); i++) { await g.steer(pg[0], pg[2]); await wait(150); } await g.until('page read', () => window.__vlPlay.page.state === 'read', 4000); await wait(2600); };
  const atDoor = async () => { await g.goTo(2.5, -9.9, 9000); await g.face(2.5, -11.2); await wait(900); };
  const P = {
    async words() { await g.until('lost', () => window.__vlPlay.phase === 'lost', 12000); await wait(3200); await readPage(); { const L = await ev(() => { const W = window.__arcade.walkable, r = []; for (let x = 3.6; x <= 7.2; x += .1) for (let z = 5.8; z <= 9.4; z += .1) { const d = Math.hypot(x - 5.4, z - 7.6); if (d < 1.6 && W(x, z)) r.push([+d.toFixed(2), +x.toFixed(1), +z.toFixed(1)]); } r.sort((a, b) => a[0] - b[0]); return r; });
        g.log('GROUND within 1.6 m of the lily (its word is "leaf")', L.length, L.slice(0, 3)); await g.goTo(4.7, 6.2, 9000); await wait(1000); for (const p of L.slice(0, 40).filter((_, i) => i % 13 === 0)) { if (await ev(() => window.__vlPlay.met.includes('leaf'))) break; const P = await g.pathTo(p[1], p[2]); g.log('to the lily', p, 'the path ends short by', P?.short); await g.goTo(p[1], p[2], 7000); await wait(1200); } } await g.goTo(-3.0, 2.6, 14000); await wait(1500); await note('words met'); },
    async dark() { await g.goTo(1.7, -2.4, 14000); await g.face(1.7, -4.8); await wait(900); await g.say('bell'); await wait(4000); await note('dark'); await g.still('dark'); await g.say('star'); await g.until('dark solved', () => window.__vlPlay.problems[0].solved, 9000); await wait(2500); await note('dark after the star'); await g.still('dark-lit'); },
    async row() { await g.goTo(3.2, -2.0, 14000); await wait(1200); await g.goTo(1.7, -2.4, 14000); await g.face(1.7, -4.8); await wait(900); const w0 = await W();
      for (let i = 0; i < 2; i++) { await g.setRow('w:bird', 'w:kite'); await watch('row-wrong', 3, 600); g.log('ROW wrong', i + 1, 'marks so far', (await W()).marks - w0.marks); await wait(3000); }
      await g.setRow('w:star', 'w:kite'); await watch('row-right', 5, 350); await wait(1500); g.log('ROW right', (await W()).marks - w0.marks); await note('row'); },
    async letters() { await atDoor(); await g.still('at-door'); await g.say('open the door'); await watch('letters', 9, 700); await g.goTo(2.5, -13.5, 3500); await note('LETTERS end'); await g.still('letters-end'); },
    async leaf() { await atDoor(); await g.say('leaf'); await watch('leaf', 9, 800); await note('LEAF end'); },
    async miss() { await atDoor(); const m0 = (await W()).marks; for (let i = 0; i < 3; i++) { await g.say('star'); await wait(3600); g.log('MISS', i + 1, 'marks', (await W()).marks - m0); await g.still('miss' + (i + 1)); } },
    async open() { await atDoor(); await g.say('bell'); await watch('open', 4, 900); await note('DOOR'); },
    async cross() { await g.goTo(2.5, -10.6, 9000); await wait(800); await g.say('wonderful'); await watch('cross', 10, 800); await note('CROSS end'); },
    async limit() { await wait(3000); for (let i = 0; i < 29; i++) { await ev(i => window.__vlDream.send(i % 2 ? 'kite' : 'star'), i); await wait(320); } await wait(6000); // then one at a time: does his body answer each
      for (let i = 0; i < 5; i++) { const w0 = await W(); await ev(i => window.__vlDream.send(i % 2 ? 'kite' : 'star'), i); await wait(1200); g.log('LIMIT', i + 1, 'things', await ev(() => window.__vlPlay.things.length), 'his body answered', (await W()).makings - w0.makings); if (i > 2) await g.still('limit' + i); await wait(3800); } },
    async shell() {
      await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 20000); await wait(1500); await readPage(); await g.goTo(-3.0, 2.6, 14000); await wait(1500); await g.goTo(5.0, 5.8, 14000); await wait(1200); await note('shell words');
      await g.goTo(1.9, -.9, 9000); await g.face(1.7, -4.8); await wait(600); await g.say('star'); await wait(2500); await note('star left'); await g.still('star-in-shell');
      const s = await ev(() => window.__vlPlay.trap.seam.toArray()); const dx = .3 - s[0], dz = 2.6 - s[2], l = Math.hypot(dx, dz); await g.goTo(s[0] + dx / l * 2, s[2] + dz / l * 2, 9000); await g.face(s[0], s[2]); await g.say('bell');
      await g.until('open', () => window.__vlPlay.trap.state === 'open', 15000); await g.goTo(4.6, 1.5, 6000); await wait(5000); await note('SHELL open, he is away from the dark'); await g.still('shell-open');
      await g.goTo(1.7, -2.9, 9000); await watch('to-dark', 4, 700); await note('SHELL at the dark'); },
    async ride() {
      await ev(() => new Promise(d => { const f = () => { const p = window.__vlPlay; if (p.phase === 'words') { p.regain(); p.inward.active = false; d(); } else requestAnimationFrame(f); }; f(); })); /* (before his ring opens on the way: the real seal shuts it) */ await wait(2500); g.log('REMOTE regain (his words back, the seal not played)'); await ev(() => window.__vlPlay.closeLine()); for (const z of [-36, -31, -26]) { await g.goTo(2.5, z, 9000); await wait(1500); const c = await ev(() => ({ canSay: window.__vlDream.canSay, line: window.__vlDream.line.isOpen, seal: window.__vlPlay.seal?.state, ring: window.__vlPlay.inward?.open, run: window.__vlRun.phase, shot: !!window.__vlRun.shot })); g.log('CAN HE SAY', z, c); if (c.canSay) break; } await note('beyond the gap');
      await g.say('cloud'); await wait(2500); await g.say('ride'); for (let i = 0; i < 8; i++) { await note('ride'); await g.still('ride' + i); await wait(1100); } await wait(2500); await note('RIDE over');
      await g.say('dog'); await wait(2500); await g.say('ride'); for (let i = 0; i < 5; i++) { await note('ground ride'); if (i % 2) await g.still('gride' + i); await wait(1700); } await wait(2500);
      await g.say('boat'); await wait(2200); await g.say('ride'); await wait(2600); await note('riding as the Gate comes'); g.log('REMOTE the run is told to go to the Gate'); await ev(() => window.__vlRun.gate());
      for (let i = 0; i < 16; i++) { g.log('gate', await ev(() => ({ zip: window.__arcade.snapshot().position.map(v => +v.toFixed(1)), ride: window.__vlPlay.riding, run: window.__vlRun.phase, shot: window.__vlRun.gateShot.shot }))); await g.still('gate' + i); await wait(650); } },
    async aloud() {
      await g.until('scene', () => window.__vlRun.phase === 'scene', 40000); await g.until('after', () => window.__vlRun.phase === 'after', 150000); await wait(4000);
      g.log('REMOTE the seal gives (not played)'); await ev(() => window.__vlPlay.onSealOpen()); await g.until('words back', () => window.__vlPlay.regained, 8000); await wait(2500); g.log('ALOUD why', await ev(() => window.__vlDebug.held?.()), await ev(() => ({ focus: document.hasFocus(), pieces: Object.keys(window.__vlPlay.pieces) }))); if (!(await g.setRow('w:kite'))) { g.log('REMOTE the wheel did not open by the key: opened from here'); await ev(() => { const p = window.__vlPlay.pieces; p.wheel.open(true); }); await wait(700); g.log('pick', await ev(() => window.__vlPlay.pieces.pick('w:kite'))); await wait(600); await page.keyboard.press('Enter'); }
      for (let i = 0; i < 8; i++) { g.log('ALOUD', await ev(() => ({ face: window.__vlRun.face, things: window.__vlPlay.things.map(t => t.word) }))); await g.still('aloud' + i); await wait(500); } },
    async enter() { await wait(2600); await g.say('a red kite'); for (let i = 0; i < 4; i++) { await wait(i ? 1000 : 900); const shot = await ev(() => window.__vlPlay.makingShot ?? 'no such reading'); await page.keyboard.press('Enter'); await wait(350); const open = await ev(() => window.__vlDream.line.isOpen); g.log('ENTER', i, 'the shot is on:', shot, 'the line opened:', open); await g.still('enter' + i); if (open) break; }
      if (await ev(() => window.__vlDream.line.isOpen)) { await page.keyboard.type('bigger', { delay: 60 }); await g.still('typed'); await page.keyboard.press('Enter'); } for (let i = 0; i < 5; i++) { await wait(500); await g.still('after' + i); await note('ENTER after'); } },
    async page(by = 'bird') { await wait(2600); for (const w of ['a red kite', 'lantern', 'many', 'cloud', 'boat']) { await ev(w => window.__vlDream.send(w), w); await wait(w === 'a red kite' ? 5200 : 2600); } g.log('REMOTE things sent straight to the game; the page let loose'); await ev(() => window.__vlPlay.loosePage()); await wait(1500); await g.still('loose'); await g.say(by);
      for (let i = 0; i < 24; i++) { const s = await ev(() => ({ page: window.__vlPlay.page, caught: window.__vlRun.caught })); g.log('PAGE', s); await g.still(by.replace(/ /g, '') + i); await wait(260); } },
    async snag() { await P.page('tower'); },
    async morning() {
      await wait(3000); await g.say('twelve birds'); await wait(2500); await note('TWELVE');
      await ev(() => window.__vlDream.send('kite')); await wait(150); await ev(() => window.__vlDream.send('bigger')); const early = await ev(() => { const b = window.__vlPlay.world.bodies.at(-1); return { r: b.radius, s: b.obj.scale.x }; }); await wait(2600); const late = await ev(() => { const b = window.__vlPlay.world.bodies.at(-1); return { r: b.radius, s: b.obj.scale.x }; });
      await ev(() => window.__vlDream.send('kite')); await wait(1200); const one = await ev(() => { const b = window.__vlPlay.world.bodies.at(-1); return { r: b.radius, s: b.obj.scale.x }; }); g.log('BIGGER while it grew', { early, late, grown: one, 'radius over size, big': +(late.r / late.s).toFixed(3), 'as made': +(one.r / one.s).toFixed(3) }); await g.still('bigger');
      // the hidden bead: his line open, the play hushed (the way a story lens hushes it), a tap where a bead is
      await page.keyboard.press('Enter'); await wait(1800); const bead = await ev(() => { const p = window.__vlPlay, k = p.fan.find(x => x.startsWith('w:')), m = p.root.children.find(c => c.name === 'fan-' + k); const tap = v => { window.__vlDream.line.setText(''); m.visible = v; p.tapFan(k); return window.__vlDream.line.text; }; return { bead: k, 'tapped while hidden, the line reads': tap(false), 'tapped while shown': tap(true) }; }); g.log('REMOTE BEAD (hidden by the probe for the length of the tap, as a line of speech over it hides it)', bead); await wait(300); await ev(() => window.__vlPlay.closeLine()); await wait(500);
      // the cancelled touch on his chest
      const c = await page.context().newCDPSession(page), at = await ev(() => { const cam = window.__vlDebug.camera ?? window.__arcade.camera, s = window.__arcade.snapshot(), v = cam.position.clone().set(s.position[0], s.position[1] + .85, s.position[2]).project(cam); return [(v.x * .5 + .5) * innerWidth, (-v.y * .5 + .5) * innerHeight]; }).catch(e => { g.log('no camera to aim by', e.message); return null; });
      if (at && g.touch) { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at[0], y: at[1] }] }); await wait(60); await c.send('Input.dispatchTouchEvent', { type: 'touchCancel', touchPoints: [] }); await wait(1500); g.log('CANCELLED TOUCH at', at.map(Math.round), 'wheel open:', await ev(() => window.__vlPlay.pieces.wheel.isOpen)); await g.still('cancelled'); await page.keyboard.press('Escape'); await wait(800); }
      // the catcher, while he rides another thing
      await g.say('boat'); await wait(2200); await ev(() => window.__vlPlay.loosePage()); await wait(4300); await ev(() => window.__vlDream.send('bird')); await wait(120); await ev(() => { const p = window.__vlPlay; p.say('boat'); p.say('ride'); });
      for (let i = 0; i < 6; i++) { g.log('CATCH', await ev(() => ({ page: window.__vlPlay.page.state, ride: window.__vlPlay.riding, birds: window.__vlPlay.world.bodies.filter(b => b.kind === 'flies').slice(-3).map(b => b.mode + ' ' + b.obj.position.toArray().map(v => +v.toFixed(2)).join()) }))); await wait(1800); } await wait(4000);
      const m = () => ev(() => window.__vlPlay.world.bodies.filter(b => b.kind === 'flies').map(b => b.mode)); g.log('CATCH end, modes of what flies', await m()); await g.still('catch-end'); },
  };
  for (const p of DO) { g.log('── ' + p); await P[p](); }
  g.log('WATCHED', await W());
} catch (e) { console.error(e); } finally { await g?.close(); back(); process.exit(0); }
