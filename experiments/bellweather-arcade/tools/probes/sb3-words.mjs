// Task SB3, 25 December: words and signs in the picture over the first level, for the jury's rows (qa/reviews/walk-jury-20261225-words.md). A look run:
//   VL_LOOK=1 node tools/probes/sb3-words.mjs <build>/out <out dir> 844x390 proof | morning,warden
//   proof    the old ring on him, then the same picture with that one mesh put out      morning  the court from its start, Mira's word game answered with "lamp", her page read
//   warden   his scene, then shut in: the words of the ribbon, "bridge" typed slowly, the bell answered
import { openGame, takeLock } from './lib/player.mjs';
import { watchSpeech } from './sb1-watch.mjs';
const [root, out, size = '844x390', todo = 'morning,warden'] = process.argv.slice(2), DO = todo.split(','), C = [.3, 2.6], ang = (r, a = -.8) => [C[0] + Math.cos(a) * r, C[1] + Math.sin(a) * r];
process.env.TMP = process.env.TEMP = 'E:/Projects/VibeLearn/_scratch_review/sb3/tmp';
const back = await takeLock('sb3'); let g, w;
const S = () => g.ev(() => { const D = window.__vlDebug; let light = null; D.scene.traverse(m => { if (m.name === 'chest-light' || m.geometry?.parameters?.innerRadius === .86) light = [m.name || 'old ring', m.parent?.visible && m.visible ? +m.material.opacity.toFixed(2) : 0]; });
  return { light, signs: window.__vlSigns?.state ? [window.__vlSigns.state.now, window.__vlSigns.state.breath] : null, mira: window.__vlMira?.state ? [window.__vlMira.state.stage, window.__vlMira.state.text, window.__vlMira.box ? ['x0', 'y0', 'x1', 'y1'].map(k => Math.round(window.__vlMira.box[k])) : null] : null, say: window.__vlHudWorld.standing().map(s => [s.who, s.text.slice(0, 26), s.box.map(Math.round).join(), s.at.map(Math.round).join(), s.face ? ['x0', 'y0', 'x1', 'y1'].map(k => Math.round(s.face[k])).join() : null, window.__vlGuide?.onScreen?.().filter(q => q.text === s.text).flatMap(q => q.face.map(f => [f.x0, f.y0, f.x1, f.y1].map(Math.round).join()))]) }; });
const shot = async n => { await g.still(n); g.log('S', n, JSON.stringify(await S().catch(e => String(e.message).slice(0, 80)))); };
const typed = async (s, n) => { await g.page.keyboard.press('Enter'); await g.wait(400); for (const ch of s) { await g.page.keyboard.type(ch); await g.wait(90); } await shot(n + '-typing'); await g.wait(900); await shot(n + '-stood'); };
try {
  for (const part of DO) {
    g = await openGame({ root, out: out + '/' + part, size, query: { film: 0, ...(part === 'warden' ? { run: 'warden' } : part === 'beyond' ? { run: 'wall' } : part === 'seal' ? { pf3: 'seal' } : {}) } }); w = part === 'proof' ? null : await watchSpeech(g);
    if (part === 'proof') { for (let i = 0; i < 14; i++) { await g.wait(900); const s = await S(); if (s.light?.[1] > .1) break; } await shot('ring-on');
      await g.ev(() => window.__vlDebug.scene.traverse(m => { if (m.geometry?.parameters?.innerRadius === .86) m.material.visible = false; })); await g.wait(120); await shot('ring-off'); }
    if (part === 'morning') { let said = false, left = 9; for (let i = 0; i < 90 && left > 0; i++) { if (said) left--; await g.wait(1300); await shot('m' + String(i).padStart(2, '0')); const m = await g.ev(() => window.__vlMira?.state ?? null);
      if (!said && /tiny/.test(m?.text ?? '')) { said = true; await g.say('lamp'); await g.wait(500); await shot('lamp-a'); await g.wait(600); await shot('lamp-b'); } } }
    if (part === 'why') { for (let i = 0; i < 160; i++) { await g.wait(250); const r = await g.ev(() => window.__vlHudWorld.standing().filter(s => /tower/.test(s.text)).map(s => { const f = q => ['x0', 'y0', 'x1', 'y1'].map(k => Math.round(q[k])).join(); return { box: s.box.map(Math.round), at: s.at.map(Math.round), hard: s.hard.map(f), people: s.people.map(f), soft: s.soft.map(f) }; })); if (r.length) { g.log('WHY', JSON.stringify(r)); if ((globalThis.n = (globalThis.n ?? 0) + 1) > 3) break; } } await shot('why'); }
    if (part === 'chase') { let said = 0, idle = 0; for (let i = 0; i < 130; i++) { await g.wait(1300); const m = await g.ev(() => window.__vlMira?.state ?? null), run = await g.ev(() => window.__vlRun.phase); if (run === 'scene') break;   // the page's flight and the old man's lines, up to the Warden
      if (!said && !/tiny/.test(m?.text ?? '')) { if (i < 5) await shot('a' + i); continue; } await shot('c' + String(i).padStart(2, '0')); if (++idle % 7 === 1 && said < 6) { await g.say(['lamp', 'kite', 'cloud', 'snail', 'star', 'bridge'][said++]).catch(e => g.log('say', String(e).slice(0, 80))); await g.wait(400); } } }
    if (part === 'mend') {   // the review's rows: a word clicked on its letters, the line open while somebody speaks and while she reads, guessed words in her close shot, his chest from behind
      const fan = () => g.ev(() => { const D = window.__vlDebug, cam = D.camera, out = []; D.scene.traverse(m => { if (!m.name.startsWith('fan-')) return; const q = m.userData.ofLight ? m : m.children.find(c => c.userData.ofLight); if (!q) return; q.updateWorldMatrix(true, false);
        const P = q.geometry.parameters, V = m.position.constructor, at = y => { const p = new V(0, y, 0).applyMatrix4(q.matrixWorld).project(cam); return [(p.x * .5 + .5) * innerWidth, (.5 - p.y * .5) * innerHeight, p.z]; }, a = at(P.height * .2), b = at(-P.height * .2), c = at(0); out.push({ n: m.name, x: Math.round(c[0]), y: Math.round(c[1]), px: +(b[1] - a[1]).toFixed(1), z: +c[2].toFixed(3), seen: m.visible }); }); return out; }).catch(e => String(e).slice(0, 120));
      const note = async n => { g.log('FAN', n, JSON.stringify(await fan())); await shot(n); };
      let clicked = 0, lit = 0, read = 0, ghosts = 0, said = 0, idle = 0;
      for (let i = 0; i < 420 && !(clicked && read > 1 && ghosts > 1 && lit > 4); i++) {
        await g.wait(330); const s = await S(), st = await g.ev(() => ({ reads: !!window.__vlMira?.reads, lens: !!window.__vlMira?.lens, open: !!window.__vlDream?.line?.isOpen, text: window.__vlDream?.line?.text ?? '', run: window.__vlRun.phase, making: !!window.__vlPlay.makingShot })); if (st.run === 'scene') break;
        if (s.light?.[1] > .3 && lit < 8) { lit++; await shot('lit' + lit + '-' + s.light[1]); for (let k = 0; k < 8; k++) { await g.wait(250); if (((await S()).light?.[1] ?? 0) < .03) { await shot('unlit' + lit); break; } } }
        if (i === 6) await note('speaks');
        if (!clicked && i > 8 && st.open && !st.text) { const F = await fan(), f = Array.isArray(F) && F.find(x => x.n === 'fan-w:bridge' && x.seen && x.z < 1); if (f) { clicked = 1; await note('before-click'); await g.page.mouse.click(f.x, f.y); await g.wait(500); g.log('CLICK', JSON.stringify(f), JSON.stringify(await g.ev(() => window.__vlDream.line.text))); await note('after-click'); for (let k = 0; k < 12; k++) await g.page.keyboard.press('Backspace'); } }
        if (st.reads && read < 3) { read++; if (!st.open) await g.page.keyboard.press('Enter'); await g.wait(500); await note('reads' + read); }
        if (st.lens && st.open && !st.reads && ghosts < 3 && clicked && !/tiny/.test(s.mira?.[1] ?? '')) { ghosts++; await g.page.keyboard.type('kite '); await g.wait(1400); await note('ghosts' + ghosts); for (let k = 0; k < 6; k++) await g.page.keyboard.press('Backspace'); }
        if (/tiny/.test(s.mira?.[1] ?? '') && !said) { said = 1; if (ghosts < 2) { ghosts++; await g.page.keyboard.type('tiny '); await g.wait(1400); await note('ghosts-her-shot'); for (let k = 0; k < 6; k++) await g.page.keyboard.press('Backspace'); } await g.say('lamp'); }
        if (said && ++idle % 26 === 8 && said < 6) await g.say(['', 'kite', 'cloud', 'snail', 'star', 'bridge'][said++]).catch(() => {}); } g.log('MEND', JSON.stringify({ clicked, lit, read, ghosts, said })); }
    if (part === 'seal') { await g.wait(6000); for (let i = 0; i < 8; i++) { await shot('e' + i); await g.wait(1800); } }   // (no hand sign at the bridge or the seal)
    if (part === 'beyond') { await g.wait(7000); for (let i = 0; i < 6; i++) { await shot('b' + i); await g.wait(1500); } await typed('bridge', 'b-bridge'); await g.page.keyboard.press('Enter'); await g.wait(6000); await typed('zxqv blorp', 'b-nonsense'); }
    if (part === 'warden') {
      await g.until('scene', () => window.__vlRun.phase === 'scene', 60000); for (let i = 0; i < 40 && await g.ev(() => window.__vlRun.phase === 'scene'); i++) { await shot('w' + String(i).padStart(2, '0')); await g.wait(1900); }
      await g.until('closed', () => window.__vlPlay.trap.state === 'closed', 20000); await g.wait(3500); await shot('shut'); await g.goTo(1.2, 1.2, 9000); await g.lookAt(...ang(6.2), null, 3); await g.wait(2500); await shot('before-the-bells');
      await typed('bridge', 'bridge'); await g.page.keyboard.press('Escape'); await g.wait(500); await g.goTo(...ang(4.4), 9000); await g.lookAt(...ang(6.2), null, 3); await typed('', 'ribbon'); await g.page.keyboard.press('Escape');
      await g.say('bell'); for (let i = 0; i < 8; i++) { await g.wait(900); await shot('bell' + i); } }
    if (w) await w.stop().catch(e => console.error(e.message)); await g.close().catch(() => {}); g = w = null;
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (w) await w.stop().catch(() => {}); if (g) await g.close().catch(() => {}); back(); }
