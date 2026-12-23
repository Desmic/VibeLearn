// Task LT1: the light plan in the game. Several lights from the same spot in one window, today's among them. Looking only: never a number of speed.
//   VL_LOOK=1 node tools/probes/lt1-look.mjs 844x390|1920x1080 [court,pool,film,low]
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync } from 'node:fs';
const [size = '844x390', todo = 'court,pool'] = process.argv.slice(2), DO = todo.split(','), S = 'E:/Projects/VibeLearn/_scratch_review/lt1', root = S + '/game-a/out', out = `${S}/look/${size.split('x')[0]}`;
process.env.TMP = process.env.TEMP = S + '/tmp'; mkdirSync(out, { recursive: true }); let bad = 0;
const back = await takeLock('lt1');
async function run(name, query, play) { if (!DO.includes(name)) return; let g; try { g = await openGame({ root, out: `${out}/${name}`, size, query: { film: 0, zip: 'v5', ...query }, trace: false }); await play(g); } catch (e) { console.log('FAILED', name, e.stack); bad++; } finally { await g?.close().catch(() => {}); } }
const settle = async g => { for (let i = 0, same = 0, last = ''; i < 40 && same < 4; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; return [r.info.memory.textures, r.info.memory.geometries, r.info.programs.length, window.__vlCourtPlace?.stats?.pieces ?? 0].join(); }); same = s === last ? same + 1 : 0; last = s; await g.wait(1500); } g.log('settled'); };
const sim = (g, s) => g.ev(s => { window.__arcade.simulate(s); }, s);
const pic = async (g, n) => { await g.ev(() => { window.__arcade.draw(); window.__arcade.draw(); }); await g.wait(150); await g.page.screenshot({ path: `${g.out}/${n}.png` });
  g.log('pic', n, await g.ev(() => { const L = window.__vlLight, m = window.__vlMood.state; return { scene: L.scene, shares: L.shares, exposure: +m.exposure.toFixed(3), sun: +m.sunIntensity.toFixed(2), dir: m.sunDir.toArray().map(v => +v.toFixed(2)), shade: '#' + m.shade.getHexString(), k: +m.shadeK.toFixed(2), wall: +m.wallLight.toFixed(2), cloud: +m.cloudK.toFixed(2) }; })); };
/** one light on: a scene's own values with some changed (`id` '' : today's); twice stepped, so that the kept shadow map follows the sun */
const light = async (g, id, p = null, secs = 1) => { await g.ev(([id, p]) => { const L = window.__vlLight; if (p) L.set(id, p); L.hold(id); }, [id, p]); await sim(g, secs); await sim(g, .6); };
const stand = (g, x, z, yaw = 0, zoom = 3.4) => g.ev(([x, z, y, k]) => { const A = window.__arcade; A.frame(null); A.pose(x, z, y, .2, k, y); }, [x, z, yaw, zoom]);

// (the `a` row puts the data's own values back; keep it equal to first-words-light-plan.ts)
const COURT = { b: { light: { shade: '#c1d2ff', shadeK: 1.04, hemiIntensity: .2 } }, c: { light: { shade: '#8492fa', shadeK: .85, hemiIntensity: .17 } }, a: { light: { shade: '#a9b6ff', shadeK: .9, hemiIntensity: .17 } } };
const POOL = { 'b-cloud-over-him': { light: { cloudRZ: 7.4 } }, 'c-no-cloud': { light: { cloudK: 0 } }, 'd-hotter': { light: { cloudRZ: 5.2, cloudK: .9, sunIntensity: 4.2 } }, a: { light: { sunIntensity: 3.4 } } };
/** somebody whose face is turned to where the player comes from (so that the plan's sun is behind them): the lens before them, `away` m */
const face = (g, away) => g.ev(away => { const D = window.__vlDebug, T = D.THREE, A = window.__arcade; let best = null, k = .2; D.scene.traverse(o => { const h = o.userData?.person?.head; if (!h) return; for (let q = o; q; q = q.parent) if (!q.visible) return; const p = h.getWorldPosition(new T.Vector3()); if (Math.abs(p.x) > 9 || Math.abs(p.z) > 9) return; const f = new T.Vector3(0, 0, -1).applyQuaternion(o.getWorldQuaternion(new T.Quaternion())), v = f.z - .05 * Math.hypot(p.x + 1, p.z - 2) + (/mira|glass/i.test(o.name) ? .15 : 0); if (v > k) { k = v; best = [o, p, f]; } });
  if (!best) return null; const [o, p, f] = best; o.userData.shotSubject = true; const s = new T.Vector3(-f.z, 0, f.x), c = p.clone().addScaledVector(f, away).addScaledVector(s, away * .3); c.y += .08; A.frame(c.toArray(), [p.x, p.y + (away > 1.5 ? -.2 : .04), p.z]); return [o.name, p.toArray().map(v => +v.toFixed(2)), 'faces', f.toArray().map(v => +v.toFixed(2))]; }, away);

await run('court', {}, async g => { await settle(g); await g.ev(() => window.__arcade.hold(true)); await stand(g, -1.2, 5.6, -.35); await sim(g, 1);
  await light(g, 'morning'); await pic(g, 'a'); for (const n of ['b', 'c']) { await light(g, 'morning', COURT[n]); await pic(g, n); }
  await light(g, 'morning', COURT.a); for (const [n, d] of [['near', 1.05], ['talk', 2.3]]) { g.log('face', n, await face(g, d)); await sim(g, .1); await pic(g, `face-${n}-a`); await light(g, ''); await pic(g, `face-${n}-today`); await light(g, 'morning'); }
  await stand(g, -1.2, 5.6, -.35); await light(g, 'morning'); await pic(g, 'a-again'); await light(g, ''); await pic(g, 'today'); });
await run('pool', { pf3: 'inward' }, async g => { await g.until('the way is on', () => window.__vlPlay.inward?.active && window.__arcade.snapshot().position[2] < -15, 90000); await settle(g); await g.ev(() => window.__arcade.hold(true)); await stand(g, 2.5, -26.6); await sim(g, 2);
  g.log('touched', await g.ev(() => window.__vlPlay.inward.touch('heron'))); await sim(g, 3.4); g.log('the plan by itself', await g.ev(() => [window.__vlLight.scene, window.__vlLight.moving]));
  await light(g, 'pool', null, 10); await pic(g, 'a'); for (const n of ['b-cloud-over-him', 'c-no-cloud', 'd-hotter']) { await light(g, 'pool', POOL[n]); await pic(g, n); }
  await light(g, 'pool', POOL.a); await g.ev(() => window.__arcade.frame([-6.5, 4.6, -20.5], [3.4, .2, -31.5])); await sim(g, .3); await pic(g, 'wide-a'); await stand(g, 2.5, -26.6); await light(g, ''); await pic(g, 'today'); });
// the join from the film to the play, in real time: the last cut takes the morning's light
await run('film', { film: 1 }, async g => { if (!(await g.ev(() => window.__vlFilm?.playing))) g.log('the film does not play by itself', await g.ev(() => { window.__vlFilm?.play?.(); return window.__vlFilm?.playing; }));
  await g.until('before the last cut', () => window.__vlFilm.t >= 60 || window.__vlFilm.handed, 260000); for (let i = 0; i < 16; i++) { const s = await g.ev(() => [window.__vlFilm.t, window.__vlFilm.playing, window.__vlLight.scene, +window.__vlMood.state.exposure.toFixed(2)]); await g.page.screenshot({ path: `${g.out}/f${String(i).padStart(2, '0')}.jpg`, quality: 88, type: 'jpeg' }); g.log('film', i, s); if (!s[1] && i > 3) break; await g.wait(450); } await g.wait(1500); await g.page.screenshot({ path: `${g.out}/play.jpg`, quality: 88, type: 'jpeg' }); });
await run('low', { quality: 'low' }, async g => { await settle(g); await g.ev(() => window.__arcade.hold(true)); await stand(g, -1.2, 5.6, -.35); await sim(g, 1); await light(g, 'morning'); await pic(g, 'a'); await light(g, ''); await pic(g, 'today'); });
back(); console.log(bad ? `LT1 LOOK ENDED, ${bad} FAILED` : 'LT1 LOOK ENDED, all taken'); process.exit(bad ? 1 : 0);
