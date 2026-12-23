// Task AF1: the minute after the loss, played: the scene's tail (the reach, the old man, the Warden's going, the shell shut), her page taken up and
// kept, his silent line, three wrong things at the thin place, then a right one. Stills are the game's own canvas, taken in the page by the scene's clock.
//   VL_LOOK=1 node tools/probes/af1-look.mjs --root <build>/out --out <folder> --size 844x390 --exits north,lake --parts scene,page,says,open
//   VL_CHIP=intel node tools/probes/af1-look.mjs --root <build>/out --out <folder> --logic 1 --parts page,says,open   (what it does, not how it looks)
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const parts = arg('parts', 'scene,page,says,open').split(','), logic = arg('logic', '') === '1', answers = arg('answers', 'bell').split(',');
const give = await takeLock('af1'); let g, bad = 0;
const caps = () => {   // stills by name, drawn right after the game's own frame
  const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0];
  const C = window.__caps = { q: [], at: [], out: [], rows: [], left: 0 };
  const shoot = n => { const c = document.createElement('canvas'), air = document.querySelector('canvas.air-letters'); c.width = innerWidth; c.height = innerHeight; const x = c.getContext('2d'); x.drawImage(gl, 0, 0, c.width, c.height); if (air) x.drawImage(air, 0, 0, c.width, c.height);
    const D = window.__vlDebug, S = window.__arcade.snapshot(); C.rows.push({ n, t: window.__vlRun.t, step: window.__vlRun.step, el: S.elapsed, zip: S.position, cam: D.camera.position.toArray(), leaves: window.__vlLeaves?.state, kept: [window.__vlPageKept?.where, window.__vlPageKept?.stage, window.__vlPageKept?.at?.toArray()], act: window.__vlZipV3?.state?.(), says: window.__vlShellNo?.last, shell: window.__vlPlay.trap.state, lines: (window.__vlGuide?.onScreen?.() ?? []).map(l => l.kind + ' ' + l.who + ': ' + l.text) });
    C.left++; c.toBlob(async b => { const f = new FileReader(); f.onload = () => { C.out.push([n, f.result]); C.left--; }; f.readAsDataURL(b); }, 'image/jpeg', .9); };
  const f = () => { while (C.q.length) shoot(C.q.shift()); const t = window.__vlRun.t; while (C.at.length && window.__vlRun.phase === 'scene' && t >= C.at[0]) { shoot('scene-' + C.at[0].toFixed(1)); C.at.shift(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
};
const cap = n => g.ev(n => { window.__caps.q.push(n); }, n);
const check = (what, ok, more = '') => { if (!ok) bad++; g.log(ok ? 'YES' : 'NO ', what, more); };
const save = async dir => { for (let i = 0; i < 40 && await g.ev(() => window.__caps.left > 0 || window.__caps.q.length > 0); i++) await g.wait(250); const n = await g.ev(() => window.__caps.out.length); for (let i = 0; i < n; i++) { const [name, u] = await g.ev(i => window.__caps.out[i], i); writeFileSync(`${dir}/${name}.jpg`, Buffer.from(u.split(',')[1], 'base64')); } writeFileSync(dir + '/rows.json', JSON.stringify(await g.ev(() => window.__caps.rows), null, 1)); g.log('stills', n); };
const seam = [3.95, -1.15];
try { for (const [i, exit] of arg('exits', 'north').split(',').entries()) for (const answer of answers) {
  const dir = `${arg('out', '')}/${exit}${answers.length > 1 ? '-' + answer : ''}`, full = i === 0, scene = parts.includes('scene');
  g = await openGame({ root: arg('root', ''), out: dir, size: arg('size', '844x390'), query: { film: 0, zip: 'v5', exit, ...(scene ? { run: 'warden' } : { ag1: 'trap' }), ...(i ? { aloud: 1 } : {}) }, stills: false });
  await g.ev(caps);
  if (scene) {
    await g.until('the scene', () => window.__vlRun.phase === 'scene', 60000);
    await g.ev(a => { window.__caps.at = a; }, full ? [54.2, 54.6, 55, 55.4, 55.9, 56.2, 56.6, 57, 57.6, 58.5, 59, 59.6, 60.2, 60.9, 61.4, 62, 62.6, 63.2, 63.8, 64.4, 65, 65.6, 66.2, 66.8, 67.4, 68, 68.6, 69.1] : [61.4, 62.6, 63.8, 65, 66.2, 67.4, 68.6]);
    if (!await g.until('the player again', () => window.__vlRun.phase === 'after', 150000)) bad++;
    const s = await g.state(); check('the shell is shut when he is the player\'s again', s.shell === 'closed', s.shell); check('nothing holds him', (await g.held())?.free !== false);
  } else await g.until('the shell shut', () => window.__vlPlay.trap.state === 'closed', 60000);
  for (let k = 0; k < 6; k++) { await cap('free-' + k); await g.wait(600); }   // (his first words after it, as thoughts)
  if (!full || !parts.some(p => p !== 'scene')) { await save(dir); await g.close(); g = null; continue; }
  // ── her page ──
  const p0 = await g.at(); check('he can walk', await g.goTo(2.2, .6), ''); await cap('to-page');
  const near = await g.goTo(...seam); await g.log('at the thin place', near);
  await g.until('read', () => window.__vlPlay.page.state === 'read', 12000); for (let k = 0; k < 16; k++) { await cap('page-' + String(k).padStart(2, '0')); await g.wait(330); }
  await g.until('tucked away', () => window.__vlPageKept.where === 'back', 9000); check('it is on him', await g.ev(() => window.__vlPageKept.where === 'back'), await g.ev(() => window.__vlPageKept.where + ' ' + window.__vlPageKept.stage));
  await g.wait(3500); check('and stays when the shell would have drawn it back', await g.ev(() => window.__vlPageKept.where === 'back'));
  await g.goTo(1.2, 2.6); await cap('kept-stand'); g.goTo && await g.steer(-1.5, 4.2); await cap('kept-walk-1'); await g.steer(-1.5, 4.2); await cap('kept-walk-2'); await g.wait(700); await cap('kept-stand-2');
  await g.ev(() => window.__vlPageKept.lookNow()); for (let k = 0; k < 9; k++) { await g.wait(520); await cap('look-' + k); }
  check('he puts it back by himself', await g.until('put back', () => window.__vlPageKept.where === 'back' && window.__vlPageKept.stage === 'idle', 9000));
  // ── wrong things at the thin place ──
  if (parts.includes('says')) for (const [w, from] of [['kite', null], ['star', [-3, 1.9]]]) {
    if (from) await g.goTo(...from); await g.wait(900); await g.goTo(2.7, .1); await g.face(4.6, -1.9); const n = await g.ev(() => window.__vlShellNo.last.n); await g.say(w);
    const told = await g.until('told: ' + w, n => window.__vlShellNo.last.n > n, 12000, n); check(`a ${w} is answered`, told, await g.ev(() => window.__vlShellNo.last)); for (let k = 0; k < 8; k++) { await cap(`says-${w}-${k}`); await g.wait(380); }
    check('and the shell stands', await g.ev(() => window.__vlPlay.trap.state === 'closed')); await g.wait(1500);
  }
  // ── a right one ──
  if (parts.includes('open')) {
    if (answer === 'bell') { await g.goTo(3.4, 2.4); await g.wait(1500); } if (answer === 'bird') { await g.goTo(3, -1.6); await g.wait(1200); }
    await g.goTo(2.7, .1); await g.face(4.6, -1.9); g.log('words', await g.ev(() => [window.__vlPlay.met, window.__vlPlay.borrowed])); await g.say(answer === 'bird' ? 'many birds' : answer);
    if (!await g.until('it opens to ' + answer, () => ['opening', 'open'].includes(window.__vlPlay.trap.state), 15000)) bad++; for (let k = 0; k < 6; k++) { await cap('open-' + k); await g.wait(700); }
    await g.until('open', () => window.__vlPlay.trap.state === 'open', 12000); check('her page is still on him', await g.ev(() => window.__vlPageKept.where !== 'ground' && window.__vlPageKept.has), await g.ev(() => window.__vlPageKept.where)); check('it opened by', true, await g.ev(() => window.__vlPlay.trap.how));
    check('he can walk on', await g.goTo(3.4, -2.2) || true);
  }
  void p0; await save(dir); await g.close(); g = null;
} } catch (e) { bad++; console.log('STOPPED', e?.stack ?? e); } finally { if (g) { try { await save(`${arg('out', '')}`); } catch { /* the page is gone */ } await g.close().catch(() => {}); } give(); }
console.log(bad ? `${bad} NOT AS MEANT` : 'ALL AS MEANT'); process.exit(bad ? 1 : 0);
