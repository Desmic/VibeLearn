// (task TG1) the title's glitch with the world in it: nothing saved, then a place left, then a new run.
//   VL_LOOK=1 node tools/probes/tg1-look.mjs <build>/out <out folder> 844x390 [morning,gate]
import { writeFileSync } from 'node:fs';
import { openGame, takeLock, ORIGIN, LEVEL } from './lib/player.mjs';
const [root, out, size = '844x390', places = 'gate'] = process.argv.slice(2);
const give = await takeLock('TG1');
let g;
try {
  g = await openGame({ root, out, size, trace: false, query: { title: null } });
  const base = new URL(g.page.url()).searchParams;
  const open = async over => { const q = new URLSearchParams(base); for (const [k, v] of Object.entries(over)) if (v === null) q.delete(k); else q.set(k, v); await g.page.goto(ORIGIN + '/?' + q, { waitUntil: 'domcontentloaded', timeout: 120000 }); await g.page.waitForFunction(() => window.__vlPlay && window.__vlRun && window.__arcade && document.getElementById('loading')?.hidden, null, { timeout: 180000 }); };
  const kept = name => g.ev(() => { const s = JSON.parse(localStorage.getItem('bellweather.first-level.save.v1') || 'null'), l = JSON.parse(localStorage.getItem('bellweather.first-level.look.v1') || 'null'); return { save: s && { at: s.at, when: s.when }, look: l && { at: l.at, when: l.when, pic: l.pic } }; }).then(k => { let bytes = 0; if (k.look) { const b = Buffer.from(k.look.pic.split(',')[1], 'base64'); bytes = b.length; writeFileSync(`${out}/kept-${name}.jpg`, b); } g.log('kept', name, { save: k.save, look: k.look && { at: k.look.at, when: k.look.when, bytes } }); return k; });
  const title = async name => {
    if (!(await g.until('the world is at hand', () => !!window.__vlTitle?.world, 60000))) return;
    g.log(name, 'world:', await g.ev(() => window.__vlTitle.world), 'first row:', await g.ev(() => document.querySelector('.title-menu button').textContent));
    // the title's own glitches, unasked: does the world show in them, and for how long
    const own = await g.ev(() => new Promise(done => { const seen = []; let was = false, t0 = 0; const from = performance.now(), f = t => { const c = document.querySelector('.title-world:not(.in-glass)'), on = !!c && !c.hidden; if (on && !was) t0 = t; if (!on && was) seen.push(Math.round(t - t0)); was = on; if (t - from < 14000) requestAnimationFrame(f); else done(seen); }; requestAnimationFrame(f); }));
    g.log(name, 'own glitches with the world in them, ms (a look run: not a timing)', own);
    for (const [k, strong] of [['weak1', false], ['weak2', false], ['strong1', true], ['strong2', true]]) { await g.ev(s => window.__vlTitle.glitch(s, 2500), strong); await g.wait(500); await g.page.screenshot({ path: `${out}/${name}-${k}.png` }); await g.wait(2150); if (strong) { await g.page.screenshot({ path: `${out}/${name}-${k}-after.png` }); await g.wait(1900); } }
    await g.page.screenshot({ path: `${out}/${name}-still.png` });
  };
  const lenses = await g.ev(() => { const A = window.__arcade, c = window.__vlDebug.renderer.domElement, out = {}; for (const [n, p, l] of [['title', null, null], ['rise15', [-36, -22, 82], [0, 8, 0]], ['rise17', [-27, 9, 54], [-2, 4, 0]], ['rise19', [-4.5, 7.5, 31], [-1, 2.4, 2]]]) { if (p) A.frame(p, l); else A.draw(); out[n] = c.toDataURL('image/jpeg', .85); } A.frame(null); return out; });
  for (const [n, u] of Object.entries(lenses)) writeFileSync(`${out}/lens-${n}.jpg`, Buffer.from(u.split(',')[1], 'base64'));
  await title('a-nothing'); await kept('nothing');
  for (const p of places.split(',')) {
    if (p === 'morning') { await open({ title: 0, film: 0, keep: 1 }); await g.until('play', () => window.__vlRun.phase === 'play', 90000); await g.wait(3000); await g.say('bird'); await g.wait(6000); await g.goTo(1.7, -2.6, 9000); }
    else { await open({ title: 0, run: p, keep: 1 }); await g.until('a new place is kept', () => { const s = JSON.parse(localStorage.getItem('bellweather.first-level.save.v1') || 'null'); return !!s && s.at !== 'morning'; }, 200000); await g.wait(4000); }
    await g.until('saved with a picture', () => localStorage.getItem('bellweather.first-level.look.v1'), 60000); await kept(p + '-in-play');
    for (const k of ['w', 'd']) { await g.page.keyboard.down(k); await g.wait(1200); await g.page.keyboard.up(k); } await g.wait(1500);
    await g.page.screenshot({ path: `${out}/b-${p}-left-here.png` });
    await open({}); await kept(p + '-after-leaving'); await title('b-' + p);
  }
  g.log('REMOTE press: Start a new training run'); await g.ev(() => document.querySelector('.title-menu [data-act=start]').click()); await g.wait(4000); await kept('after-start-again');
} catch (e) { console.log('FAILED', e.stack); } finally { await g?.close(); await give?.(); console.log('TG1 ENDED'); }
