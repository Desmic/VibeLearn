// Task ZP1: what Zip shows, seen (and, on the Intel chip, that he lets go). Stills are JPEG. Every wait is on what the game says.
//   VL_LOOK=1 node tools/probes/zp1-look.mjs <build>/out <out dir> 844x390 made,after|clips
//   VL_CHIP=intel node tools/probes/zp1-look.mjs <build>/out <out dir> 844x390 letgo
import { mkdirSync, writeFileSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const [root, out, size = '844x390', todo = 'made,after'] = process.argv.slice(2), DO = todo.split(','), back = await takeLock('zp1'); let failed = 0;
const st = g => g.ev(() => ({ ...window.__vlZipNotices.state, body: window.__vlZipV3.state().acting ?? null, face: window.__vlZipV3.state().feeling }));
const shot = (g, name) => g.page.screenshot({ path: `${g.out}/${name}.jpg`, type: 'jpeg', quality: 82 });
/** stills one after another while something is shown (from now until it is over, at most `max` ms), each with what the listener says */
async function strip(g, tag, max = 13000) {
  const L = [], t0 = Date.now(); let began = false, over = 0;
  for (let i = 0; Date.now() - t0 < max; i++) { const s = await st(g), name = `${tag}-${String(i).padStart(2, '0')}`; await shot(g, name); L.push({ name, ms: Date.now() - t0, ...s, theirs: undefined }); if (s.showing) began = true; else if (began && ++over > 1) break; await g.wait(120); }
  writeFileSync(`${g.out}/${tag}.json`, JSON.stringify(L, null, 1)); g.log(tag, L.map(x => `${x.clock}:${x.showing ?? '-'}/${x.eyes ?? '-'}/${x.body ?? '-'}`).join('  ')); return L;
}
const quiet = async g => { await g.until('nothing shown', () => !window.__vlZipNotices.state.showing && !window.__vlPlay.makingShot && !window.__vlPlay.riding, 25000); };
const listener = g => g.until('the listener is there', () => !!window.__vlZipNotices && !window.__vlFilm?.playing, 30000);
async function run(name, query, play) { let g; mkdirSync(`${out}/${name}`, { recursive: true });
  try { g = await openGame({ root, out: `${out}/${name}`, size, query: { film: 0, zip: 'v5', ...query } }); await listener(g); await play(g); g.log('LISTENER', await g.ev(() => window.__vlZipNotices.log)); }
  catch (e) { console.error(name, e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); } }
const shut = async g => { if (await g.ev(() => window.__vlDream.line.isOpen)) { await g.page.keyboard.press('Escape'); await g.until('his line is shut', () => !window.__vlDream.line.isOpen, 4000); } };
const check = (g, what, ok, more = '') => { if (!ok) failed++; g.log(ok ? 'PASS' : 'FAIL', what, more); };
try {
  if (DO.includes('clips')) await run('clips', {}, async g => {   // each clip on him, by its own path, at three moments of it, from his front
    const NAMES = (process.env.ZP1_CLIPS ?? '').split(',').filter(Boolean); const at = await g.at(); if (await g.ev(() => window.__vlDream.line.isOpen)) await g.page.keyboard.press('Escape');
    const mod = await g.ev(() => performance.getEntriesByType('resource').map(r => r.name).find(n => /people\/clip-library\.js/.test(n))); await g.ev(async m => { await (await import(m)).allClips(); }, mod);
    await g.page.addStyleTag({ content: '#app>:not(canvas),.say,.say-line,.hint{}' });
    await g.ev(([x, z]) => { const A = window.__arcade; window.__vlZipNotices.hold('stage'); A.hold(true); A.pose(x, z, 2.4, .2, 3.4, 2.4); window.__vlZipV3.settleTurn(); A.simulate(1.5); window.__vlDebug.scene.traverse(o => { if (o.userData.person) { let p = o, z = false; while (p) { if (p === window.__vlDebug.zipRig.root) z = true; p = p.parent; } if (!z) o.visible = false; } }); }, [at[0], at[2]]);
    for (const n of NAMES) { const [clip, feel = 'calm'] = n.split(':'); for (const [i, u] of [.15, .5, .82].entries()) {
      const p = await g.ev(([clip, feel, u]) => { const A = window.__arcade, Z = window.__vlZipV3; Z.act(null, { blend: .02 }); Z.feel(feel, .05); A.simulate(.1); Z.act(clip, { loop: true, speed: .0001, from: u, blend: .02 }); A.simulate(.4); const s = A.snapshot().position, y = 2.4 + Math.PI + .5, d = 3.0; A.frame([s[0] + Math.sin(y) * d, s[1] + 1.15, s[2] + Math.cos(y) * d], [s[0], s[1] + .8, s[2]]); A.draw(); return Z.state().acting; }, [clip, feel, u]);
      if (!p) g.log('NO CLIP', clip); await g.wait(60); await shot(g, `${clip}-${i}`); } }
    await g.ev(() => { const A = window.__arcade, Z = window.__vlZipV3; Z.act(null); Z.feel('calm', .1); A.simulate(1); }); const near = async n => { await g.ev(() => { const A = window.__arcade, s = A.snapshot().position, y = 2.4 + Math.PI - .5; A.simulate(1.2); A.frame([s[0] + Math.sin(y) * 1.9, s[1] + 1.2, s[2] + Math.cos(y) * 1.9], [s[0], s[1] + .95, s[2]]); A.draw(); }); await g.wait(60); await shot(g, n); };
    await near('mark-0-before'); await g.ev(() => window.__vlZipV3.unlock('first-word')); await near('mark-1-after'); await near('mark-2-later');
  });
  if (DO.includes('made')) await run('made', {}, async g => {
    await g.until('he may speak', () => window.__vlDream.canSay || window.__vlDream.line.isOpen, 30000); await g.wait(1500);
    for (const w of (process.env.ZP1_WORDS ?? 'kite,dragon,cat,flibber,ghost,cake,grave,dragon').split(',')) { await quiet(g); await shot(g, `before-${w}-${Date.now() % 1e6}`);
      if (w === 'dragon') { await g.page.keyboard.press('Enter'); await g.wait(300); }
      await g.say(w); await g.until(`${w} is answered`, () => !!window.__vlZipNotices.state.showing, 6000); await strip(g, `${w}${(g.n = (g.n ?? 0) + 1)}`); }
    // the player types and has not sent: he turns his head and waits
    await quiet(g); if (!(await g.ev(() => window.__vlDream.line.isOpen))) await g.page.keyboard.press('Enter'); await g.wait(300); await g.page.keyboard.type('and th', { delay: 120 }); await strip(g, 'hears', 3000); for (let i = 0; i < 6; i++) await g.page.keyboard.press('Backspace'); await g.page.keyboard.press('Escape');
  });
  // (a game of its own: the Warden comes 90 s in, and in his scene nothing of this is shown)
  if (DO.includes('place')) await run('place', {}, async g => {
    await shut(g); await g.until('his eyes find the wall of water', () => window.__vlZipNotices.log.some(l => /firstWall/.test(l)), 40000); await strip(g, 'wall', 9000);
    await g.say('cloud'); await g.wait(2500); await g.say('ride'); await g.until('on it', () => window.__vlPlay.riding, 6000); await strip(g, 'ride', 14000);
  });
  if (DO.includes('after')) await run('after', { pf2: 'lost' }, async g => {   // (an open line takes the letter keys: shut before he walks)
    await g.until('the loss', () => window.__vlPlay.phase !== 'all', 30000); await g.wait(3500); await shut(g); const p = await g.ev(() => window.__vlPlay.page.ground); if (p) await g.goTo(p[0], p[2]);
    await g.until('the page is read', () => window.__vlPlay.page.state === 'read', 20000); await g.wait(7000);
    await shut(g); await g.goTo(3.6, 3.4); await g.until('a word is lent', () => window.__vlPlay.borrowed.length > 0, 20000); await strip(g, 'given', 6000);
    await shut(g); await g.goTo(1.7, -2.4); await g.wait(800); await g.say('kite'); await strip(g, 'tried', 8000); await g.say('bell'); await strip(g, 'solved', 10000); await g.note('solved');
  });
  if (DO.includes('letgo')) {
    await run('letgo', {}, async g => {
      const mine = s => s.look || s.feel || s.act; await g.until('he may speak', () => window.__vlDream.canSay || window.__vlDream.line.isOpen, 30000);
      const make = async w => { await g.ev(w => window.__vlPlay.say(w), w); }; await make('kite'); await g.wait(500); await quiet(g);
      await make('dragon'); await g.until('his body answers', () => !!window.__vlZipNotices.state.act, 12000);
      check(g, 'a hold: eyes, face and body let go in the same moment', !mine(await g.ev(() => { window.__off = window.__vlZipNotices.hold('page'); return window.__vlZipNotices.state; })));
      await g.until('his body is still again', () => !window.__vlZipV3.state().acting, 4000); await make('ghost'); await g.wait(4000); const h = await st(g); check(g, 'held: a making is not answered', !h.showing && !mine(h), h);
      await g.ev(() => { window.__off(); window.__off(); }); await make('cat'); await g.until('answered again after the hold', () => !!window.__vlZipNotices.state.showing, 6000); const two = await g.ev(() => { const a = window.__vlZipNotices.hold('page'), b = window.__vlZipNotices.hold('idle'); a(); const n = window.__vlZipNotices.state.held.length; b(); return [n, window.__vlZipNotices.state.held.length]; }); check(g, 'two holders: each lets go of its own', two[0] === 1 && two[1] === 0, two);
      // the loose page: his eyes are the play's
      await g.ev(() => window.__vlPlay.loosePage()); await g.until('the page has his eyes', () => window.__vlZipNotices.state.theirs.look, 8000); await make('stone'); await g.wait(1200); const l = await st(g); check(g, 'loose page: his eyes stay on it while his face answers a making', !l.look && l.theirs.look && !!l.showing, l);
      // somebody else's face and body: he yields, and gives back what they asked for
      await quiet(g); await g.ev(() => window.__vlZipV3.feel('sorrow', .2)); await make('bridge'); await g.until('his answer', () => window.__vlZipNotices.state.feel, 6000); await quiet(g); await g.wait(1200); check(g, 'the feeling somebody else gave him is his again afterwards', (await st(g)).face === 'sorrow', (await st(g)).face); await g.ev(() => window.__vlZipV3.feel(null, .2));
      await make('house'); await g.until('his body answers', () => !!window.__vlZipNotices.state.act, 12000); const f = await g.ev(() => { window.__vlZipV3.act('HeadShake'); return [window.__vlZipNotices.state.act, window.__vlZipV3.state().acting]; }); check(g, 'another act takes his body and is not cut', f[0] === null && f[1] === 'HeadShake', f);
      // the Warden comes in the middle of an answer
      await quiet(g); await make('lion'); await g.until('his body answers', () => !!window.__vlZipNotices.state.act, 12000); await g.ev(() => window.__vlRun.come()); await g.until('the scene', () => window.__vlRun.phase === 'scene' && window.__vlRun.step, 15000);
      check(g, 'the scene: everything let go at its first step', !mine(await st(g)), await st(g)); let any = 0, n = 0; while (await g.ev(() => window.__vlRun.phase === 'scene') && n < 400) { n++; if (mine(await st(g))) any++; await g.wait(300); } check(g, `the scene: nothing of his in ${n} looks at it`, any === 0, any);
      await g.until('after the loss', () => window.__vlPlay.phase !== 'all' && window.__vlRun.phase === 'after', 60000); await g.wait(1500); check(g, 'after it he is hurt and free', (await st(g)).hurt, await st(g)); g.log('RESULT', failed ? failed + ' FAILED' : 'all passed');
    });
  }
  if (DO.includes('ring')) await run('ring', { pf3: 'inward' }, async g => {   // a close-in: the pool's ring; and a line that opens with words on it is nobody typing
    await g.until('by the pool', () => window.__vlPlay.inward.active, 30000); await g.until('his eyes rest on something', () => window.__vlZipNotices.state.look, 60000); check(g, 'a line standing open with words on it: he does not listen', !(await g.ev(() => window.__vlZipNotices.log)).some(l => /listens/.test(l)), await g.ev(() => window.__vlDream.line.text));
    await g.ev(() => { window.__vlPlay.inward.forceOpen = true; }); await g.until('the ring is open', () => window.__vlPlay.inward.open, 8000); await g.wait(600); const s = await st(g); check(g, 'the ring open: everything of his let go', !s.look && !s.feel && !s.act && !s.showing, s);
    await g.wait(6000); const s2 = await st(g); check(g, 'and nothing begun while it is', !s2.look && !s2.showing, s2);
    await g.ev(() => { window.__vlPlay.inward.forceOpen = false; }); await g.until('shut', () => !window.__vlPlay.inward.open, 20000); if (!(await g.ev(() => window.__vlDream.line.isOpen))) await g.page.keyboard.press('Enter'); await g.wait(400); await g.page.keyboard.type('hel', { delay: 150 }); await g.until('he listens when somebody does type', () => window.__vlZipNotices.log.some(l => /listens/.test(l)), 5000); check(g, 'typing: his eyes come to the lens', (await st(g)).eyes === 'player', await st(g)); g.log('RESULT', failed ? failed + ' FAILED' : 'all passed');
  });
} finally { back(); process.exit(process.exitCode ?? (failed ? 1 : 0)); }
