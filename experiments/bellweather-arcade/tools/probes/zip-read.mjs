// Task ZP1 (26 Dec, for Astra): how Zip reads, near and far, as he is, in joy, drained of colour, among lanterns and in the evening, on three labelled sheets.
//   node tools/probes/zip-read.mjs [size 1920x1080] [out dir]            takes its turn for the card by itself (a look run, RTX, High, muted)
// No build is needed after a change to the look files: the page gets src/kit/cell-skin.ts, src/worlds/zip-hero-look.ts and src/dream/lamplight.ts as they stand in
// the checkout this script lies in, over a base build that stays as it is. Every feeling, grey and light below is asked for by the game's own calls.
//   ZIP_READ_ALSO=src/worlds/zip-v3-feelings.ts,...   more source files to lay over it (they must fit the base build)
//   ZIP_READ_SRC=<worktree>/experiments/bellweather-arcade     take the look files from another checkout (a worktree without this probe)
//   ZIP_READ_ROOT=<build>/out                         another base build (default: ZP1's copy; tools/probes/zip-read-build.sh makes it from a commit)
//   ZIP_READ_ONLY=day,joy,evening,lanterns,grey       only these parts (the sheets then hold only these)
//   ZIP_READ_FIND=1                                   (for this probe's own upkeep) which ways the lens can stand 14 m off him
import { stripTypeScriptTypes } from 'node:module'; import { createHash } from 'node:crypto'; import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
// The last line is always `ZIP READ DONE <n> sheets in <s> s` (the sheets' paths stand above it, one a line) or `ZIP READ FAILED: <why>`; the exit code says the same.
const T0 = Date.now(), faults = [], line1 = e => String(e?.message ?? e).split('\n').map(x => x.trim()).filter(Boolean).slice(0, 3).join(' | ').slice(0, 400);
const failed = why => { console.log(`ZIP READ FAILED: ${line1(why)}`); process.exit(1); };
process.removeAllListeners('warning'); process.on('uncaughtException', failed); process.on('unhandledRejection', failed);
process.env.VL_CHIP === 'intel' || (process.env.VL_LOOK = '1');
const { openGame, takeLock } = await import('./lib/player.mjs');
const GAME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..'), size = process.argv[2] ?? '1920x1080', out = path.resolve(process.argv[3] ?? `${GAME}/quality/zp1/read-${size}`);
const root = process.env.ZIP_READ_ROOT ?? 'E:/Projects/VibeLearn/_scratch_review/zp1/game-a/out', only = process.env.ZIP_READ_ONLY?.split(','), does = p => !only || only.includes(p);
const LOOK = ['src/kit/cell-skin.ts', 'src/worlds/zip-hero-look.ts', 'src/dream/lamplight.ts', ...(process.env.ZIP_READ_ALSO ?? '').split(',').filter(Boolean)];
const PARTS = ['day', 'joy', 'evening', 'lanterns', 'grey']; for (const p of only ?? []) if (!PARTS.includes(p)) failed(`ZIP_READ_ONLY has no part "${p}" (it has ${PARTS.join(', ')})`);
if (!existsSync(root + '/build.json')) failed('no base build at ' + root);
// where he stands and which way (rad); the lens stands `side` rad off his nose, `up` rad over the level
const STAND = { x: 1, z: 8, yaw: .98, side: .6, up: .12 }, FOV = 56, MID = .85, FAR = [1.5, 3, 4.5, 6, 9, 14];

// the look files as they stand now, as the page takes them
const laid = LOOK.map(f => { const at = `${process.env.ZIP_READ_SRC ?? GAME}/${f}`; if (!existsSync(at)) failed('no such look file: ' + at); const s = readFileSync(at, 'utf8'), js = (() => { try { return stripTypeScriptTypes(s, { mode: 'strip' }); } catch (e) { return failed(`${f} does not parse: ${line1(e)}`); } })().replace(/((?:from|import)\s*\(?\s*)(['"])(\.{1,2}\/[^'"]+?)\2/g, (_, a, q, p) => a + q + (/\.\w+$/.test(p) ? p : p + '.js') + q); return { f, js, id: createHash('sha256').update(s).digest('hex').slice(0, 6) }; });
const base = JSON.parse(readFileSync(root + '/build.json', 'utf8')).id, commit = existsSync(root + '/base-commit.txt') ? ' (' + readFileSync(root + '/base-commit.txt', 'utf8').trim() + ')' : '';
const corner = `base ${base}${commit} + ${laid.map(l => `${path.basename(l.f, '.ts')} ${l.id}`).join(', ')}`;

mkdirSync(out, { recursive: true }); const t0 = Date.now(), back = await takeLock('zip-read'), tHeld = Date.now(); let g; const shots = [];
try {
  // a look file that breaks the page or a shader ends the run at once, with the reason
  let broke; const broken = new Promise((_, no) => { broke = no; }); broken.catch(() => {});
  const watch = page => { page.on('pageerror', e => { if (!g || laid.some(l => (e.stack ?? '').includes(l.f.replace(/\.ts$/, '.js')))) broke(Error('the page broke: ' + line1(e))); });
    page.on('console', m => { const t = m.text(); if (/Shader Error|not compiled|not linked/i.test(t)) broke(Error('a shader did not compile: ' + (t.match(/ERROR: [^\n]*/)?.[0] ?? t.slice(0, 200)))); }); };
  const opening = openGame({ root, out, size, query: { film: 0, zip: 'v5' }, prep: async page => { watch(page); for (const l of laid) await page.route(u => u.pathname === '/' + l.f.replace(/\.ts$/, '.js'), r => { l.used = true; return r.fulfill({ contentType: 'text/javascript', body: l.js }); }); } });
  opening.catch(() => {}); g = await Promise.race([opening, broken]);
  const work = (async () => {
  g.log('LAID OVER', corner); for (const l of laid) if (!l.used) faults.push('the page never asked for ' + l.f);
  await g.until('the game stands ready', () => !!window.__vlZipNotices && !!window.__vlZipV3 && !!window.__vlLight && !window.__vlFilm?.playing, 40000);
  await g.wait(6000);   // (the court's dressing)
  if (await g.ev(() => window.__vlDream.line.isOpen)) { await g.page.keyboard.press('Escape'); await g.until('his line is shut', () => !window.__vlDream.line.isOpen, 4000); }
  await g.ev(() => window.__vlDebug.renderer.domElement.classList.add('zip-read')); await g.page.addStyleTag({ content: 'body *{visibility:hidden!important} canvas.zip-read{visibility:visible!important}' });
  /** the game's clock stands and moves only by this */
  const go = s => g.ev(s => { window.__arcade.simulate(s); }, s);
  /** the lens `d` m from the middle of him, off his nose; what it is that he shows is read from the game */
  const shot = async (name, d, label, o = {}) => {
    const r = await g.ev(([d, side, up, MID, FOV]) => { const A = window.__arcade, D = window.__vlDebug, Z = D.zipRig.root, e = Z.matrixWorld.elements, p = [e[12], e[13] + MID, e[14]], y = Math.atan2(-e[8], -e[10]) + side, c = Math.cos(up) * d, C = D.camera;
      const cam = [p[0] + Math.sin(y) * c, p[1] + Math.sin(up) * d, p[2] + Math.cos(y) * c]; D.scene.traverse(o => { if (/^(hand-mark|touch-mark|sign-F)$/.test(o.name)) o.visible = false; }); /* (the marks for the player's hands: not part of the question, and they blink) */ A.frame(cam, p); if (C.fov !== FOV) { C.fov = FOV; C.updateProjectionMatrix(); } D.scene.updateMatrixWorld(); if (A.draw) A.draw(); /* (a scene's shot puts its own field of view on the lens: the player's is laid back before the picture is drawn) */
      const s = window.__vlZipV3.state(), b = s.muted; return { fov: C?.fov, zip: p.map(v => +v.toFixed(2)), cam: cam.map(v => +v.toFixed(2)), feeling: s.feeling, acting: s.acting ?? null, voiceTaken: b, light: window.__vlLight.scene, moving: window.__vlLight.moving, hit: A.pick(0, 0) }; }, [d, o.side ?? STAND.side, STAND.up, MID, FOV]);
    await g.wait(80); await g.page.screenshot({ path: `${out}/${name}.jpg`, type: 'jpeg', quality: 92 });
    const seen = r.hit?.dist ?? null, blocked = seen !== null && seen < d - .7; g.log(blocked ? 'BLOCKED' : 'shot', name, r); shots.push({ name, d, label, wide: !!o.wide, blocked, ...r });
  };
  const people = on => g.ev(on => { const D = window.__vlDebug; D.scene.traverse(o => { if (!o.userData.person) return; for (let p = o; p; p = p.parent) if (p === D.zipRig.root) return; if (on) { if (o.userData.zipReadHid) { o.visible = true; o.userData.zipReadHid = false; } } else if (o.visible) { o.visible = false; o.userData.zipReadHid = true; } }); }, on);

  await g.ev(([x, z, yaw]) => { const A = window.__arcade; window.__off = window.__vlZipNotices.hold('stage'); A.hold(true); A.pose(x, z, yaw, .2, 4, yaw); window.__vlZipV3.settleTurn(); window.__vlLight.hold('morning'); }, [STAND.x, STAND.z, STAND.yaw]);
  await people(false);   // (nobody in the way, and nobody's colours on his side: this is about him)
  // (he looks round at the lens in his joy: it stands before him ahead of every part, whichever parts are asked for, or he would turn away from the pictures)
  const before = () => g.ev(([side, up, MID]) => { const Z = window.__vlDebug.zipRig.root, e = Z.matrixWorld.elements, p = [e[12], e[13] + MID, e[14]], y = Math.atan2(-e[8], -e[10]) + side, d = 6; window.__arcade.frame([p[0] + Math.sin(y) * Math.cos(up) * d, p[1] + Math.sin(up) * d, p[2] + Math.cos(y) * Math.cos(up) * d], p); }, [STAND.side, STAND.up, MID]);
  await go(.1); await before(); await go(3);
  if (process.env.ZIP_READ_FIND) {
    for (const [x, z] of [[0, 0], [2, 2], [0, 4], [3, 5], [-2, 6], [1, 8], [-4, 2]]) { const r = await g.ev(([x, z]) => { const A = window.__arcade; if (!A.walkable(x, z)) return 'no ground'; A.pose(x, z, 0, .2, 4, 0); A.simulate(.2); const p = A.snapshot().position, o = []; for (let i = 0; i < 24; i++) { const y = i * Math.PI / 12, d = 14, u = .12; A.frame([p[0] + Math.sin(y) * d * Math.cos(u), p[1] + .85 + Math.sin(u) * d, p[2] + Math.cos(y) * d * Math.cos(u)], [p[0], p[1] + .85, p[2]]); const h = [[0, 0], [0, .06], [0, -.06], [.03, 0], [-.03, 0]].map(q => A.pick(...q)).map(h => h ? h.dist : 99); o.push([i * 15, Math.min(...h) > 13 ? 'CLEAR' : Math.min(...h)]); } return o.map(q => q.join(':')).join(' '); }, [x, z]); g.log('FIND', x, z, r); }
  } else {
    if (does('day')) for (const d of FAR) await shot(`day-${d}`, d, `${d} m, as he is`);
    if (does('joy')) {   // the first ride's own moment (NOTICE_MOMENTS.rideFirst), run to its joy
      await before(); const on = await g.ev(() => { window.__off(); return window.__vlZipNotices.notice('rideFirst'); }); if (on === false) faults.push('the listener did not take rideFirst');
      let i = 0; while (i++ < 60 && await g.ev(() => window.__vlZipV3.state().feeling !== 'joy')) await go(.1); if (i > 60) faults.push('he never came to joy'); g.log('joy after', (i / 10).toFixed(1), 's'); await go(2.4);
      for (const d of FAR) await shot(`joy-${d}`, d, `${d} m, joy as on the ride`); await g.ev(() => { window.__off = window.__vlZipNotices.hold('stage'); });
    }
    await g.ev(() => { window.__vlZipV3.feel('calm', .3); }); await go(4);
    if (does('evening')) { await g.ev(() => window.__vlLight.hold('evening')); await go(16); await shot('evening-4.5', 4.5, "4.5 m, the ride's evening light"); await g.ev(() => window.__vlLight.hold('morning')); await go(4); }
    if (does('lanterns')) {
      await before();
      const n = () => g.ev(() => window.__vlPlay.things.filter(t => t.word === 'lantern').length); let k = 0, was = 0;
      for (; k < 16 && (was = await n()) < 12; k++) { await g.ev(() => window.__vlPlay.say('lantern')); await go(1.5); } g.log('lanterns', await n(), 'after saying it', k, 'times'); if (await n() < 12) faults.push(`only ${await n()} lanterns were made`); await go(4);
      await people(false); await shot('lanterns-6', 6, `6 m, among ${await n()} made lanterns`, { wide: true });
    }
    if (does('grey')) {   // the Warden's own scene, run to a little after his voice is taken
      await g.ev(() => { window.__vlLight.hold(null); window.__off?.(); window.__vlZipV3.feel(null, .2); window.__vlRun.come(); }); await people(true); let i = 0;
      for (let st; i < 300 && (st = await g.ev(() => window.__vlRun.step)) !== 'drain'; i++) await go(st === 'take' ? .1 : .5); if (i >= 300) faults.push('the scene of the Warden never came to the drain'); await go(3.5); /* (the next step of the scene begins 3.8 s after it) */ await g.note('drained');
      // (here his body is turned toward Mira already: straight off his nose the lens has him three-quarter)
      for (const d of [1.5, 4.5, 9]) await shot(`grey-${d}`, d, `${d} m, his voice taken`, { side: 0 });
    }
    writeFileSync(out + '/shots.json', JSON.stringify({ corner, size, when: new Date().toISOString(), shots }, null, 1));
  }
  })(); work.catch(() => {}); await Promise.race([work, broken]);
} catch (e) { faults.push(line1(e)); }
finally { await g?.close().catch(() => {}); back(); }
const tFree = Date.now(); let sheets = [];
if (shots.length && !faults.length) { const r = spawnSync('python', ['-X', 'utf8', `${GAME}/tools/probes/zip-read-sheet.py`, out], { encoding: 'utf8' }); if (r.status !== 0) faults.push('the sheets: ' + line1((r.stderr || String(r.error)).trim().split('\n').at(-1))); else sheets = r.stdout.trim().split(/\r?\n/).filter(Boolean); }
console.log(`waited ${((tHeld - t0) / 1000).toFixed(0)} s for the card, held it ${((tFree - tHeld) / 1000).toFixed(0)} s; ${shots.length} stills${shots.some(s => s.blocked) ? ', something stands before him in: ' + shots.filter(s => s.blocked).map(s => s.name).join(', ') : ''}`);
if (faults.length || (!sheets.length && !process.env.ZIP_READ_FIND)) failed(faults.join('; ') || 'no sheet was made');
for (const p of sheets) console.log(p);
console.log(`ZIP READ DONE ${sheets.length} sheets in ${((Date.now() - T0) / 1000).toFixed(0)} s`); process.exit(0);
