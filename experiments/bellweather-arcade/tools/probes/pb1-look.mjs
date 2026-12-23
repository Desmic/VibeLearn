// Task PB1: the way out to be looked at, one run a size. Stills are taken when the way's own log says a thing has happened, never by the clock alone.
//   VL_LOOK=1 node tools/lock.mjs look pb1 -- node tools/probes/pb1-look.mjs --root <copy>/out --out <folder> --size 844x390
import { mkdirSync } from 'node:fs';
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const out = arg('out'), size = arg('size', '844x390'), back = await takeLock('pb1'); mkdirSync(out, { recursive: true });
let g = null, n = 0;
const snap = async name => { await g.page.screenshot({ path: `${out}/${String(++n).padStart(2, '0')}-${name}.jpg`, type: 'jpeg', quality: 80 }); };
const strip = async (name, k, gap) => { for (let i = 0; i < k; i++) { await snap(`${name}-${i + 1}`); await g.wait(gap); } };
const count = () => g.ev(() => window.__vlPlay.way.log.length);
const logged = async (from, text, max = 20000) => { for (const t0 = Date.now(); Date.now() - t0 < max; await g.wait(60)) if (await g.ev(([n, s]) => window.__vlPlay.way.log.slice(n).some(x => x.what.includes(s)), [from, text])) return true; g.log('NOT LOGGED', text); return false; };
const open = async (place, met) => { g = await openGame({ root: arg('root'), out: `${out}/${place}`, size, stills: false, query: { film: 0, zip: 'v5', pf3: place, met } }); await g.until('words', () => window.__vlPlay.phase === 'words', 90000); await g.wait(3500); };
const solved = id => g.until(id + ' solved', i => window.__vlPlay.problems.find(p => p.id === i).solved, 30000, id);
try {
  await open('dark', 'bell,egg,star'); await g.goTo(1.7, -1.9); await g.face(1.7, -5); await g.wait(800); let c = await count();
  await snap('dark-before'); await g.say('egg'); await logged(c, 'quiet'); await snap('dark-egg-gone'); await logged(c, 'gives back'); await snap('dark-egg-back'); await g.wait(1500); await snap('dark-egg-line');
  c = await count(); await g.say('bell'); await logged(c, 'known already'); await strip('dark-bell', 3, 500); await g.ev(() => window.__vlPlay.unmakeAll());
  c = await count(); await g.say('lamp'); await g.wait(1400); await logged(c, 'puts the letters back'); await g.wait(1000); await snap('dark-letters-back');
  await logged(c, 'help 1', 40000); await g.wait(4000); await snap('dark-help-10s'); await logged(c, 'help 2', 60000); await g.wait(3500); await snap('dark-help-25s'); await logged(c, 'help 3', 90000); await g.wait(1200); await snap('dark-help-60s');
  await g.say('star'); await logged(c, 'solved'); await strip('dark-solved', 5, 650); await g.close();

  await open('door', 'bell,egg,bird'); await g.goTo(2.5, -9.2); await g.face(2.5, -12); await g.wait(800); c = await count(); await snap('door-before');
  await g.say('egg'); await logged(c, 'knocks back'); await strip('door-egg', 2, 500); await g.wait(2500); c = await count(); await g.say('bell'); await logged(c, 'known already'); await g.wait(1300); await snap('door-bell'); await g.ev(() => window.__vlPlay.unmakeAll());
  await logged(c, 'help 1', 40000); await g.wait(1800); await snap('door-help-10s'); await logged(c, 'help 2', 60000); await g.wait(2300); await snap('door-help-25s'); await logged(c, 'help 3', 90000); await g.wait(1200); await snap('door-help-60s');
  await g.say('bird'); await logged(c, 'solved'); await strip('door-solved', 5, 650); await g.close();

  await open('gap', 'bell,egg,anvil,star'); await g.goTo(2.5, -11.2); await g.face(2.5, -14); await g.wait(200); await snap('gap-arrives'); await g.until('the lens is over the edge', () => window.__vlPlay.edge.lens >= .99, 15000); await snap('gap-lens');
  c = await count(); await g.say('anvil'); await logged(c, 'falls'); await g.wait(2600); await strip('gap-anvil', 3, 450); await logged(c, 'far down'); c = await count(); await g.say('egg'); await g.wait(3600); await strip('gap-egg', 3, 600); await g.wait(2500);
  c = await count(); await g.say('star'); await logged(c, 'sinks'); await g.wait(3500); await strip('gap-star', 2, 900); await g.wait(2500); c = await count(); await g.say('bell'); await logged(c, 'answered'); await g.wait(1500); await snap('gap-bell'); await g.ev(() => window.__vlPlay.unmakeAll());
  await logged(c, 'help 1', 40000); await g.wait(1800); await snap('gap-help-10s'); await logged(c, 'help 2', 60000); await g.wait(1900); await snap('gap-help-25s'); await logged(c, 'help 3', 90000); await g.wait(1200); await snap('gap-help-60s');
  // PL1-D2: from the side of the open door
  await g.goTo(.7, -10.3); await g.wait(500); await snap('side-stands'); await g.say('bridge'); await g.until('he hops', () => window.__vlPlay.hopping, 15000);
  const path = []; for (let i = 0; i < 40 && await g.ev(() => window.__vlPlay.hopping); i++) { path.push(await g.at()); if (i % 5 === 0 && i < 25) await snap('side-hop'); await g.wait(60); } g.log('HOP PATH', path.map(p => [p[0].toFixed(2), p[2].toFixed(2)].join(',')).join(' ')); await g.wait(1500); await snap('gap-crossed'); await g.close(); g = null;
} catch (e) { console.error(e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); back(); }
process.exit(process.exitCode ?? 0);
