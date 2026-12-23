// Task WL2: the door of the way, the swifts, the golden animal, seen from where a player stands.
//   VL_LOOK=1     node tools/probes/wl2-look.mjs <build>/out <out dir> <size> court,door,warden[,boards]   (how it looks; never a time from it)
//   VL_CHIP=intel node tools/probes/wl2-look.mjs <build>/out <out dir> 844x390 logic                       (what it does)
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const [root, out, size = '844x390', todo = 'court,door,warden'] = process.argv.slice(2), DO = todo.split(','), back = await takeLock('wl2');
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
let g; const pic = n => g.page.screenshot({ path: `${g.out}/${n}.jpg`, quality: 92, type: 'jpeg' }).then(() => g.log('pic', n));
const st = () => g.ev(() => { const w = window.__wl2; return { door: w.wayDoor.state, animal: w.animal.state, swifts: { ...w.swifts.state, at: undefined } }; });
const strip = async (name, n, gap) => { for (let i = 0; i < n; i++) { await pic(`${name}-${i}`); await g.wait(gap); } };
const settle = async () => { await g.until('the three are there', () => { const s = window.__wl2; return s && s.wayDoor.ready && s.animal.state.ready && s.swifts.state.ready && (window.__vlCourtPlace?.stats?.pieces ?? 0) > 0; }, 120000);
  for (let i = 0, same = 0, last = ''; i < 40 && same < 3; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; return [r.info.memory.textures, r.info.programs.length].join(); }); same = s === last ? same + 1 : 0; last = s; await g.wait(1200); } g.log('settled', await st()); };
const shut = async () => { for (let i = 0; i < 5 && await g.ev(() => !!window.__vlDream.line.isOpen); i++) { await g.page.keyboard.press('Escape'); await g.wait(250); } await g.ev(() => { if (window.__vlDream.line.isOpen) window.__vlPlay.closeLine(); }); };
const show = on => g.ev(on => { const w = window.__wl2; w.swifts.root.visible = on; w.animal.root.visible = on; w.wayDoor.root.traverse(o => { if (o.isMesh) o.layers[on ? 'set' : 'disableAll'](0); }); }, on);
const pose = (x, z, y, p = .2, zm = 3.4) => g.ev(a => window.__arcade.pose(...a), [x, z, y, p, zm, y]);
const lens = (p, t) => g.ev(([p, t]) => window.__arcade.frame(p, t), [p, t]);
const fill = (name, v) => g.ev(([n, v]) => window.__wl2[n].root.traverse(o => { const m = o.material; if (m?.userData?.fill !== undefined) m.emissiveIntensity = v < 0 ? m.userData.fill : v; }), [name, v]);
const START = [-1.2, 5.6, 0];
async function run(name, query, play) { if (!DO.includes(name)) return; try { g = await openGame({ root, out: `${out}/${name}`, size, query: { film: 0, ...query } }); if (name !== 'warden') await g.page.addStyleTag({ content: HIDE }); await play(); g.log('heard', await g.ev(() => window.__wl2?.said)); } catch (e) { console.error(name, e); process.exitCode = 1; } finally { if (g) await g.close().catch(() => {}); g = null; } }
try {
  await run('door', { stand: 'shut-door' }, async () => {
    await settle(); await g.until('lost', () => window.__vlPlay.phase === 'words' && window.__wl2.wayDoor.state.latch === 0, 30000); await shut(); await pose(2.5, -7.9, 0); await g.wait(900); await pic('shut'); await pose(2.2, -6.4, 0); await g.wait(300); await pic('shut-far');
    for (const v of [0, .15, .55]) { await fill('wayDoor', v); await g.wait(150); await pic('fill-door-' + v); } await fill('wayDoor', -1); await pose(2.5, -7.9, 0);
    await lens([3.6, 1.7, -8.2], [2.6, 1.5, -11]); await pic('shut-near'); await lens(null);
    await g.say('bird'); await g.until('answered', () => window.__vlPlay.problems.find(p => p.id === 'door').solved, 15000); await strip('opening', 16, 230); await g.until('open', () => window.__wl2.wayDoor.state.leaves === 1, 15000); await shut(); await g.wait(600); await pic('open'); g.log('state', await st());
    await g.goTo(2.5, -11.2, 8000); await g.wait(500); await pic('in-it'); await lens([2.2, 2.2, -15.4], [2.5, 1.4, -10]); await g.wait(200); await pic('from-beyond'); await lens(null);
    await pose(2.5, -10.9, Math.PI); await g.wait(400); await pic('looking-back');
  });
  await run('court', {}, async () => {
    await settle(); await shut(); await pose(...START); await g.ev(() => window.__wl2.swifts.home()); await g.until('they cling', () => window.__wl2.swifts.state.birds.filter(b => b === 'cling').length >= 7, 60000); await show(false); await g.wait(200); await pic('start-without'); await show(true); await g.wait(200); await pic('start-with');
    // the three from where he stands: the passage and its birds, the bed and the animal
    await pose(1.2, 1.6, 0); await g.wait(500); await pic('passage'); await lens([1.8, 2.1, 1.6], [1.8, 3.1, -2.8]); await pic('perched-near'); await lens(null);
    // out over the court
    await pose(...START); await g.ev(() => window.__wl2.swifts.out()); await g.wait(900); await strip('out', 9, 700);
    await pose(-1, 3, -1.6); await strip('out-water', 5, 600);
    await g.ev(() => window.__wl2.swifts.home()); await pose(1.2, 4.4, 0); await g.until('home', () => window.__wl2.swifts.state.birds.filter(b => b === 'cling').length >= 5, 45000); await pic('home');
    // he runs beneath them
    { let on = true; const film = (async () => { for (let i = 0; on && i < 12; i++) { await pic('scatter-' + i).catch(() => {}); await g.wait(120); } })(); await g.goTo(1.25, -1.6, 6000); on = false; await film; }
    // the wall behind the tree
    await g.ev(() => window.__wl2.swifts.home()); await lens([-6.2, 2.6, -11.4], [-9.4, 2.6, -8]); await g.wait(600); await pic('nestwall'); await lens(null);
    // the animal: at rest, going about, startled, trusting
    const A = () => g.ev(() => window.__wl2.animal.state); await g.until('it sits by the flowers', () => { const a = window.__wl2.animal.state; return a.mode === 'sit' && a.high > 0; }, 120000); await pose(1.6, 1.9, -.75); await g.wait(400); g.log('animal', await A()); await pic('animal-a');
    { const p = (await A()).at; await lens([p[0] - 2.6, p[1] + 1.1, p[2] + 3], [p[0], p[1] + .35, p[2]]); await pic('animal-near'); await lens(null); }
    await g.until('it hops', () => window.__wl2.animal.state.mode === 'go', 30000); await strip('animal-go', 6, 260);
    await g.until('it sits', () => window.__wl2.animal.state.mode === 'sit', 20000); { const p = (await A()).at; await pose(p[0] - 2.2, p[2] + 2.4, Math.atan2(-2.2, 2.4)); await g.wait(500); g.log('animal', await A()); await pic('animal-b'); await g.ev(() => window.__wl2.animal.scare()); await strip('animal-startle', 8, 230); }
    await pose(-.2, 4.2, 0); await g.until('it comes to him', () => window.__wl2.animal.state.by, 45000); await g.wait(600); await pic('animal-by');
    // the way beyond the passage, the door standing open in the morning
    await pose(1.7, -5.2, -.05); await g.wait(500); await pic('way-open'); await pose(2.4, -7.6, 0); await g.wait(500); await pic('way-open-near');
    // how much of its own light the paint wants
    await pose(1.2, 1.6, 0); for (const v of [0, .35]) { await fill('swifts', v); await fill('animal', v); await lens([1.8, 2.1, 1.6], [1.8, 3.1, -2.8]); await pic('fill-birds-' + v); const p = (await A()).at; await lens([p[0] - 2.6, p[1] + 1.1, p[2] + 3], [p[0], p[1] + .35, p[2]]); await pic('fill-animal-' + v); await lens(null); }
  });
  await run('warden', { run: 'warden' }, async () => {
    await g.until('the three are there', () => window.__wl2?.swifts.state.ready, 60000); await pic('before'); await g.until('scene', () => window.__vlRun.phase === 'scene', 60000); await strip('scene', 7, 1100); g.log('state', await st());
    await g.until('after', () => window.__vlRun.phase === 'after', 150000); await g.wait(1200); await pic('quiet'); g.log('state', await st());
    await g.ev(() => window.__vlPlay.regain()); g.log('REMOTE regain (his voice given back, for the birds’ return)'); await g.wait(1500); await strip('back', 9, 1300); g.log('state', await st());
  });
  await run('boards', { sayings: 0 }, async () => { await settle(); await shut(); await pose(0, -.5, 0); await g.wait(600); await pic('passage-without-boards'); await pose(1.7, -7.5, 0); await g.wait(400); await pic('way-without-boards'); });
  await run('logic', { stand: 'shut-door' }, async () => {
    const R = {}; await g.until('lost', () => window.__vlPlay.phase === 'words' && window.__wl2?.wayDoor.state.ready && window.__wl2.wayDoor.state.latch === 0, 90000); await shut();
    const row = () => g.ev(() => { const W = window.__arcade.walkable, o = {}; for (const z of [-10, -10.6, -11.2, -11.6, -11.9]) { let s = ''; for (let x = .6; x < 4.45; x += .2) s += W(x, z) ? '.' : '#'; o[z] = s; } return o; });
    R.shut = await row(); R.shutState = await st(); await g.goTo(2.5, -9.6, 9000); R.reachedShut = await g.goTo(2.5, -11.6, 4000); R.atShut = await g.at(); await g.goTo(.9, -10.9, 3500); R.roundShut = await g.at(); await g.goTo(2.5, -9.4, 6000);
    await g.say('bird'); R.answered = await g.until('answered', () => window.__vlPlay.problems.find(p => p.id === 'door').solved, 15000); R.during = await row(); R.duringState = await st(); await g.until('open', () => window.__wl2.wayDoor.state.leaves === 1, 20000); await shut(); R.open = await row(); R.openState = await st();
    R.through = await g.goTo(2.5, -11.4, 9000); R.atThrough = await g.at(); await g.goTo(2.5, -13.5, 3500); R.atEdge = await g.at(); await g.goTo(2.5, -9, 8000);
    // the court again with all his words: the birds and the animal, watched for a minute and a half
    await g.ev(() => window.__vlPlay.regain()); const w = []; let nearest = 99, lowest = 99; for (let i = 0; i < 90; i++) { const s = await g.ev(() => { const w = window.__wl2, c = window.__vlDebug.camera.position, s = w.swifts.state; return { m: s.mode, b: s.birds.map(x => x[0]).join(''), a: w.animal.state, d: Math.min(...s.at.filter((_, i) => s.birds[i] !== 'gone').map(p => Math.hypot(p[0] - c.x, p[1] - c.y, p[2] - c.z))), y: Math.min(...s.at.filter((_, i) => s.birds[i] === 'fly').map(p => p[1])) }; }); nearest = Math.min(nearest, s.d); lowest = Math.min(lowest, s.y ?? 99); if (i % 5 === 0) w.push([i, s.m, s.b, s.a.mode, s.a.here, ...s.a.at].join(' ')); if (i === 50) await g.ev(() => window.__wl2.swifts.home()); await g.wait(1000); }
    R.watch = w; R.nearestToLens = +nearest.toFixed(2); R.lowest = lowest; R.end = await st();
    await g.ev(() => window.__wl2.animal.visit({ x: -1, z: 1 })); R.visit = await g.until('visits', () => { const a = window.__wl2.animal.state; return a.mode === 'sit' && Math.hypot(a.at[0] + 1, a.at[2] - 1) < 1; }, 30000); R.visitAt = (await st()).animal; await g.wait(6000); R.stays = (await st()).animal; await g.ev(() => window.__wl2.animal.home()); R.home = await g.until('goes again', () => window.__wl2.animal.state.mode === 'go', 15000);
    writeFileSync(g.out + '/logic.json', JSON.stringify(R, null, 1)); g.log('LOGIC', R);
  });
} finally { back(); process.exit(process.exitCode ?? 0); }
