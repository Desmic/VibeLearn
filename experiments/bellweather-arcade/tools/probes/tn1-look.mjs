// Task TN1: the court's gate in the game (my copy: LT1's light, PT1's tree), everything to be seen in one look run a size.
//   VL_LOOK=1 node tools/probes/tn1-look.mjs --size 844x390
// Stills to _scratch_review/tn1/game-<size>/, the log ends with "TN1 LOOK OVER".
import { mkdirSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const size = arg('size', '844x390'), S = 'E:/Projects/VibeLearn/_scratch_review/tn1', out = `${S}/game-${size}`; mkdirSync(out, { recursive: true });
const back = await takeLock('tn1'); let g = null, n = 0;
const snap = async name => { await g.page.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 86 }); g.log('snap', name, (await g.at()).map(v => +v.toFixed(1))); };
const old = on => g.ev(on => { const t = window.__vlTownGate; t.gate.group.visible = !on; t.old.group.visible = on; }, on);
const solved = id => g.until(id + ' solved', i => window.__vlPlay.problems.find(p => p.id === i).solved, 30000, id);
try {
  g = await openGame({ root: S + '/game-a/out', out: `${out}/run`, size, stills: false, query: { film: 0, zip: 'v5', pf3: 'dark', met: 'bell,egg,star' } });
  await g.until('the gate stands', () => window.__vlTownGate?.gate.group.visible === true, 120000);
  await g.until('the tree and the stall stand', () => { const r = window.__vlCourtPlace?.root; return !!r && r.children.some(c => c.name === 'oa-stall') && r.children.some(c => c.name === 'oa-great-tree'); }, 120000);
  g.log('town', await g.ev(() => { const o = []; window.__vlTownGate.gate.group.traverse(x => { if (x.isMesh) o.push([x.name, x.material.name, x.material.type]); }); return o; })); await g.wait(4000);
  await g.until('the play is his', () => window.__vlPlay.phase === 'words', 90000);
  await g.goTo(-1.2, 5.6); await g.face(.3, -4); await g.ev(() => window.__vlLight?.hold('morning')); await g.wait(2500); await snap('first-view-morning'); await old(true); await g.wait(500); await snap('first-view-morning-old');
  await g.ev(() => window.__vlLight?.hold(null)); await g.wait(9500); await snap('first-view-old'); await old(false); await g.wait(500); await snap('first-view');
  await g.goTo(-2.5, 3.2); await g.face(.4, -4); await g.wait(1500); await snap('from-the-west'); await g.lookAt(-5, -4); await g.wait(700); await snap('west-tree-and-stall');
  await g.goTo(5.6, 1.2); await g.face(1.5, -4); await g.wait(1500); await snap('from-the-east');
  await g.goTo(1.25, .2); await g.face(1.2, -5); await g.wait(1200); await snap('before-the-bells'); await g.goTo(1.25, -2.0); for (let i = 0; i < 3; i++) { await snap('under-the-bells-' + (i + 1)); await g.wait(350); }
  await g.goTo(-.3, -2.3); await g.wait(500); await snap('dark-west-edge'); await g.goTo(3.1, -2.3); await g.wait(500); await snap('dark-east-edge');
  // the dark cleared by the player's own word, then the walk through, the lens passing the stone; and the way back
  {
    await g.goTo(1.7, -1.9); await g.face(1.7, -5); await g.wait(600); await snap('dark-close'); await g.say('star'); await solved('dark'); await g.wait(1800); await snap('dark-gone');
    await g.goTo(1.6, -4.4); await g.wait(500); await snap('inside'); await g.goTo(1.6, -6.8); await g.wait(500); await snap('through'); await g.goTo(1.4, -9.2); await g.face(1.3, -4); await g.wait(1500); await snap('from-behind');
    await old(true); await g.wait(500); await snap('from-behind-old'); await old(false); await g.goTo(1.5, -4.6); await g.wait(500); await snap('inside-looking-out'); await g.goTo(1.3, 1.5); await g.wait(500); await snap('back-in-the-court');
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); back(); console.log('TN1 LOOK OVER', size, process.exitCode ?? 0); }
process.exit(process.exitCode ?? 0);
