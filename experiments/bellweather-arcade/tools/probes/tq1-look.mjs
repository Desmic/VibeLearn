// Task TQ1: the same picture on every tier, the people's lighter copies, and the city's light after a graphics loss. Looking only: never a number of
// speed from it (the draws, triangles and bytes it prints are counts, not times).
//   VL_LOOK=1 node tools/probes/tq1-look.mjs 844x390 tiers      fixed views on High, Medium, Medium+shafts, Low as it was (post=0), Low with its glow
//   VL_LOOK=1 node tools/probes/tq1-look.mjs 844x390 court      the three copies of each person at set sizes, front and behind; walking pairs; the forced loss
//   VL_CHIP=intel node tools/probes/tq1-look.mjs 844x390 logic  what it does: both maps drawn again after a loss, in play and with the card open; the chooser's changes
//   TQ1_ONLY=high,low  TQ1_VIEWS=first,face  TQ1_WHO=elder,baker : a part of it
import { openGame, takeLock, logicRun } from './lib/player.mjs';
import { mkdirSync, statSync, writeFileSync } from 'node:fs';
const [size = '844x390', todo = 'tiers'] = process.argv.slice(2), S = 'E:/Projects/VibeLearn/_scratch_review/tq1', root = S + '/game-a/out', W = +size.split('x')[0], out = `${S}/look/${W}`;
process.env.TMP = process.env.TEMP = S + '/tmp'; mkdirSync(out, { recursive: true });
const DO = todo.split(','), only = process.env.TQ1_ONLY?.split(','), views = process.env.TQ1_VIEWS?.split(','), who = process.env.TQ1_WHO?.split(','); let bad = 0;
const say = (g, ok, ...a) => { if (!ok) bad++; g.log(ok ? 'PASS' : 'FAIL', ...a); };
const HIDE = '.goal-line,.context-act,.tap-prompt,.thought,.speech,.toast,.world-label,.control-hint,.brand,.hint,.stick-zone,.stick-base,.stick-knob{visibility:hidden!important}';
const pic = (g, n, clip) => g.page.screenshot({ path: `${g.out}/${n}.jpg`, quality: 92, type: 'jpeg', ...(clip ? { clip } : {}) });
const back = await takeLock('tq1');
async function run(name, query, play, prep) { let g; try { g = await openGame({ root, out: `${out}/${name}`, size, query: { film: 0, zip: 'v5', ...query }, prep, trace: false }); await play(g); } catch (e) { console.error(name, e); bad++; } finally { if (g) await g.close().catch(() => {}); } }
/** the place, the city, the people and their copies in, and nothing new for six seconds */
const settle = async g => { await g.page.addStyleTag({ content: HIDE }); for (let i = 0, same = 0, last = ''; i < 60 && same < 4; i++) { const s = await g.ev(() => { const r = window.__vlDebug.renderer; let c = 0; window.__vlDebug.scene.traverse(o => { if (o.isLOD && o.name === 'copies') c += o.children.length; }); return [r.info.memory.textures, r.info.programs.length, c, window.__vlCourtPlace?.stats?.pieces ?? 0].join(); }); same = s === last && !s.endsWith(',0') ? same + 1 : 0; last = s; await g.wait(1500); }
  await g.page.keyboard.press('Escape'); if (await g.ev(() => !document.getElementById('menu').hidden)) await g.page.keyboard.press('Escape'); g.log('settled'); };
/** the clock held, him at `him`, the lens as given (null: the play camera), the picture drawn */
const stand = (g, him, lens, mood = null) => g.ev(([p, l, m]) => { const A = window.__arcade; window.__vlMood?.force(m); A.hold(true); A.frame(null); A.pose(p[0], p[1], p[2], .2, 3.4, p[2]); A.simulate(1); if (l) A.frame(l[0], l[1]); A.draw(); A.draw(); }, [him, lens, mood]);
const counts = g => g.ev(() => { const r = window.__vlDebug.renderer, i = r.info, was = i.autoReset; i.autoReset = false; i.reset(); window.__arcade.draw(); const o = { draws: i.render.calls, triangles: i.render.triangles, textures: i.memory.textures, shapes: i.memory.geometries, picture: [r.domElement.width, r.domElement.height] }; i.autoReset = was; return o; });

// ── every tier the same picture ──
// (coordinator, 23 Dec: Medium with shafts waits for LT1's light; ask for it by name: TQ1_ONLY=medium-shafts)
const TIERS = { medium: { quality: 'medium' }, high: { quality: 'high' }, ...(only?.includes('medium-shafts') ? { 'medium-shafts': { quality: 'medium', shafts: 1 } } : {}), 'low-was': { quality: 'low', post: 0 }, 'low-post': { quality: 'low', post: 1 } };
const VIEWS = { first: [[-1.2, 5.6, 0], null], wide: [[-1.2, 5.6, 0], [[-9, 11, 24], [4, 0, -14]]], tree: [[2.5, -26.4, 0], [[4.8, 2.6, -33], [1.5, 1.6, -12]]], lake: [[-1.2, 5.6, 0], [[10.5, 2.3, 4], [70, -30, -120]]], down: [[1.7, -7.5, 0], null], dusk: [[-1.2, 5.6, 0], null, 'dusk'], sun: [[-1.2, 5.6, 0], [[4, 1.5, -6], [-10, 7, 4]]] };
if (DO.includes('tiers')) for (const [t, q] of Object.entries(TIERS)) { if (only && !only.includes(t)) continue; const seen = new Map();
  await run('tiers-' + t, q, async g => { await settle(g);
    let all = 0; const by = {}; for (const [f, n] of seen) { all += n; const k = f.split('/').slice(1, 3).join('/'); by[k] = (by[k] ?? 0) + n; } g.log('files asked for, MB', (all / 1e6).toFixed(1), Object.entries(by).sort((a, b) => b[1] - a[1]).slice(0, 8).map(([k, v]) => `${k} ${(v / 1e6).toFixed(1)}`));
    g.log('light maps', await g.ev(() => ({ shadow: window.__vlCity.stats.shadow, probe: window.__vlCity.stats.probe })));
    for (const [n, [him, lens, mood]] of Object.entries(VIEWS)) { if (views && !views.includes(n)) continue; await stand(g, him, lens, mood ?? null); await g.wait(400); g.log(n, await counts(g)); await pic(g, n); }
    // a close face, as the film and the talks frame it: the lens at her eyes' height, the ground behind soft where there is a lens to do it
    if (!views || views.includes('face')) { await stand(g, [-1.2, 5.6, 0], null); const f = await g.ev(() => { const D = window.__vlDebug, T = D.THREE, A = window.__arcade; let best = null; D.scene.traverse(o => { if (best || !o.userData?.person?.head || !/^actor-(glass|mira)|mira/.test(o.name)) return; for (let q = o; q; q = q.parent) if (!q.visible) return; best = o; }); if (!best) D.scene.traverse(o => { if (!best && o.userData?.person?.head && o.visible) best = o; }); if (!best) return null;
        const h = best.userData.person.head.getWorldPosition(new T.Vector3()), y = best.getWorldQuaternion(new T.Quaternion()), d = new T.Vector3(.35, 0, 1).normalize().applyQuaternion(y); h.y += .06; const p = h.clone().addScaledVector(d, .95); A.frame(p.toArray(), h.toArray()); window.__vlPost?.lens?.set?.(.9, new T.Vector4(.5, .5, .2, .42), 0, null); A.draw(); A.draw(); return [best.name, !!window.__vlPost?.lens]; }); g.log('face', f, await counts(g)); await pic(g, 'face'); await g.ev(() => window.__vlPost?.lens?.set?.(0, null, 0, null)); }
  }, async (page, folder) => { page.on('request', r => { const p = decodeURIComponent(new URL(r.url()).pathname); if (/\.(glb|jpg|png|webp|ktx2|hdr)$/.test(p)) try { seen.set(p, statSync(folder + p).size); } catch { /* not there */ } }); }); }

// ── the people's copies ──
/** the people with all three copies who can be seen: name, who, height in metres */
const folk = g => g.ev(() => { const L = []; window.__vlDebug.scene.traverse(o => { if (!o.userData?.copies || o.userData.copies.children.length < 3) return; for (let q = o; q; q = q.parent) if (!q.visible) return; const c = o.userData.copies, e = c.matrixWorld.elements; L.push({ id: o.id, name: o.name, who: c.children[0].name.replace('-full', ''), m: c.metres * Math.hypot(e[4], e[5], e[6]), copies: c.children.map(b => b.name), worn: c.worn }); }); return L; });
/** the lens so that person `id` stands `px` pixels tall, from the side `turn` (0: before them), where nothing solid stands between; the crop round them */
const aim = (g, id, px, turn) => g.ev(([id, px, turn]) => { const D = window.__vlDebug, T = D.THREE, A = window.__arcade, o = D.scene.getObjectById(id), c = o.userData.copies, e = c.matrixWorld.elements, m = c.metres * Math.hypot(e[4], e[5], e[6]), H = D.renderer.domElement.height, mid = o.getWorldPosition(new T.Vector3()); mid.y += m * .5;
  const away = m * D.camera.projectionMatrix.elements[5] * H / 2 / px + .3, q = o.getWorldQuaternion(new T.Quaternion()), R = new T.Raycaster(); R.layers.enableAll(); const solid = []; D.scene.traverseVisible(x => { if (x.isMesh && !x.isSkinnedMesh && !x.isInstancedMesh && x.geometry?.attributes?.position?.count < 60000 && x.material?.opacity !== 0) solid.push(x); });
  let best = null; for (const up of [.06, .22, .45, .8]) for (const da of [0, .3, -.3, .6, -.6, .9, -.9]) { if (best) break; const d = new T.Vector3(Math.sin(turn + da) * Math.cos(up), Math.sin(up), Math.cos(turn + da) * Math.cos(up)).applyQuaternion(q), p = mid.clone().addScaledVector(d, away); R.set(mid.clone().addScaledVector(d, .6), d); R.far = Math.max(.1, away - .7); let hit = false; try { hit = R.intersectObjects(solid, false).length > 0; } catch { /* a shape made on the card */ } if (!hit) best = { p, da, up }; }
  const blocked = !best; if (!best) best = { p: mid.clone().add(new T.Vector3(0, .8, .6).normalize().multiplyScalar(away)) }; A.frame(best.p.toArray(), mid.toArray()); window.__tq1 = { id, p: best.p, mid }; const v = mid.clone().project(D.camera), r = D.renderer.domElement.getBoundingClientRect(), css = px * r.height / H; return { away: +away.toFixed(1), blocked, x: r.left + (v.x * .5 + .5) * r.width, y: r.top + (.5 - v.y * .5) * r.height, css }; }, [id, px, turn]);
const wear = (g, id, copy) => g.ev(([id, copy]) => { const c = window.__vlDebug.scene.getObjectById(id).userData.copies; c.hold = copy; for (let i = 0; i < 3; i++) window.__arcade.draw(); return { worn: c.worn, tall: Math.round(c.tall) }; }, [id, copy]);
const crop = a => { const [w, h] = size.split('x').map(Number), k = Math.max(24, a.css * .62), x = Math.max(0, Math.min(w - 2, a.x - k)), y = Math.max(0, Math.min(h - 2, a.y - k)); return { x, y, width: Math.min(w - x, 2 * k), height: Math.min(h - y, 2 * k) }; };
if (DO.includes('court')) await run('court', { quality: 'high' }, async g => { await settle(g); await stand(g, [-1.2, 5.6, 0], null); let L = await folk(g); g.log('people with copies', L.length, L.map(p => `${p.who} ${p.name} ${p.worn}`)); await pic(g, 'court'); const rows = [];
  { const pick = [], had = new Set(); for (const p of L) if (!had.has(p.who) && (!who || who.includes(p.who))) { had.add(p.who); pick.push(p); } L = pick.slice(0, who ? 99 : 7); }
  for (const p of L) for (const [side, turn] of [['front', 0], ['back', Math.PI]]) for (const px of W < 1000 ? [420, 300, 240, 160, 90, 60, 48, 34, 24] : [900, 420, 300, 240, 160, 90, 60, 48, 34]) { const a = await aim(g, p.id, px, turn), row = { who: p.who, side, px, ...a, files: {} }; for (const copy of ['full', 'low', 'far', null]) { const w = await wear(g, p.id, copy); row.tall = w.tall; if (copy === null) row.chosen = w.worn; else { const n = `m-${p.who}-${side}-${px}-${copy}`; await pic(g, n, crop(a)); row.files[copy] = n + '.jpg'; } } rows.push(row); g.log(p.who, side, px, 'tall', row.tall, 'chosen', row.chosen, 'away', a.away, a.blocked ? 'BLOCKED' : ''); }
  writeFileSync(g.out + '/copies.json', JSON.stringify(rows));
  // walking: whoever moves, the full copy and the chosen one at the same moment, six moments a fifth of a second apart
  const moved = await g.ev(() => { const D = window.__vlDebug, T = D.THREE, A = window.__arcade, P = []; D.scene.traverse(o => { if (o.userData?.copies?.children.length === 3) P.push([o, o.getWorldPosition(new T.Vector3())]); }); A.frame(null); A.simulate(1.5); return P.map(([o, w]) => [o.id, o.userData.copies.children[0].name.replace('-full', ''), o.getWorldPosition(new T.Vector3()).distanceTo(w)]).filter(x => x[2] > .4).sort((a, b) => b[2] - a[2]).slice(0, 3); }); g.log('walking', moved); const steps = [];
  for (const [id, name] of moved) for (const px of W < 1000 ? [260, 44] : [270, 46]) for (let k = 0; k < 5; k++) { await g.ev(() => window.__arcade.simulate(.2)); const a = await aim(g, id, px, 1.2); const r = { who: name, px, k, files: {} }; for (const copy of ['full', null]) { const w = await wear(g, id, copy); r.worn = w.worn; const n = `walk-${name}-${px}-${k}-${copy ?? 'chosen'}`; await pic(g, n, crop(a)); r.files[copy ?? 'chosen'] = n + '.jpg'; } steps.push(r); }
  writeFileSync(g.out + '/walk.json', JSON.stringify(steps));
  // the whole picture with everybody full and everybody by size: what a player would see of it, and what it saves
  for (const [n, him, lens] of [['first', [-1.2, 5.6, 0], null], ['wide', [-1.2, 5.6, 0], [[-9, 11, 24], [4, 0, -14]]]]) for (const copy of ['full', null]) { await stand(g, him, lens); await g.ev(c => { window.__vlDebug.scene.traverse(o => { if (o.userData?.copies) o.userData.copies.hold = c; }); for (let i = 0; i < 3; i++) window.__arcade.draw(); }, copy); g.log(n, copy ?? 'by size', await counts(g), copy ? '' : await g.ev(() => { const k = {}; window.__vlDebug.scene.traverse(o => { if (o.userData?.copies) k[o.userData.copies.worn] = (k[o.userData.copies.worn] ?? 0) + 1; }); return k; })); await pic(g, `all-${n}-${copy ?? 'chosen'}`); }
  await loss(g); }, p => tellApart(p));

// ── the graphics taken away and given back ──
const maps = g => g.ev(() => { const s = window.__vlCity.stats; return { shadow: s.shadow?.builds, shadowBack: s.shadow?.back, probe: s.probe?.builds, probeBack: s.probe?.back }; });
async function lose(g, name, old) {
  await g.ev(o => { window.__tq1Old = o; }, old); const m0 = await maps(g); await pic(g, name + '-before');
  await g.ev(() => { const gl = window.__vlDebug.renderer.getContext(); (window.__lose = window.__lose ?? gl.getExtension('WEBGL_lose_context')).loseContext(); }); await g.wait(1200); await g.ev(() => window.__lose.restoreContext());
  for (let i = 0; i < 200 && !(await g.ev(() => document.getElementById('loading').hidden)); i++) await g.wait(150);
  await pic(g, name + '-first'); const m1 = await maps(g); await g.wait(2500); await g.ev(() => window.__arcade.draw()); await pic(g, name + '-later'); g.log(name, 'before', m0, 'in the first picture after', m1, 'later', await maps(g)); return [m0, m1];
}
async function loss(g) { await g.ev(() => window.__vlDebug.scene.traverse(o => { if (o.userData?.copies) o.userData.copies.hold = null; }));
  const V = [[1.7, -7.5, 0], null]; await stand(g, ...V);
  if (!logicRun()) await lose(g, 'loss-was', true);                    // as it is in the checkout today: TQ1's two listeners kept from hearing it
  await stand(g, ...V); if (!logicRun()) { await g.ev(() => { window.__tq1Old = false; }); }
  const [a, b] = await lose(g, 'loss-play', false); say(g, b.shadow > a.shadow && b.probe > a.probe, 'in play: both maps drawn again by the first picture', a, b);
  await g.ev(() => window.__arcade.hold(false)); for (let i = 0; i < 20 && await g.ev(() => document.getElementById('menu').hidden); i++) { await g.page.keyboard.press('Escape'); await g.wait(900); } say(g, await g.ev(() => !document.getElementById('menu').hidden), 'the pause card is open');
  const [c, d] = await lose(g, 'loss-card', false); say(g, d.shadow > c.shadow && d.probe > c.probe && await g.ev(() => window.__arcade.snapshot().paused), 'with the pause card open: both maps drawn again by the first picture, still paused', c, d);
  await g.ev(() => document.getElementById('resume')?.click()); await g.wait(1500); await pic(g, 'loss-card-closed'); }
/** TQ1's listeners told apart by their own words, so that one build shows both: with `__tq1Old` set they do not hear the event */
async function tellApart(page) { await page.addInitScript(() => { const add = EventTarget.prototype.addEventListener; EventTarget.prototype.addEventListener = function (t, f, ...a) { if (t === 'webglcontextrestored' && /\.back\+\+/.test(String(f))) { const h = f; f = function (e) { if (!window.__tq1Old) h.call(this, e); }; } return add.call(this, t, f, ...a); }; }); }
if (DO.includes('loss')) await run('loss', { quality: 'high' }, async g => { await settle(g); await loss(g); }, tellApart);

if (DO.includes('logic')) await run('logic', {}, async g => { await settle(g); await stand(g, [-1.2, 5.6, 0], null); const L = await folk(g); g.log('people', L.map(p => `${p.who}:${p.copies.length}:${p.worn}`)); say(g, L.length > 0 && L.every(p => p.copies.length === 3), 'everybody in sight has three copies'); const p = L[0];
  if (p) { const seen = []; await g.ev(id => { window.__tq1Seen = []; window.__vlDebug.scene.getObjectById(id).userData.copies.onChange = (a, b, t) => window.__tq1Seen.push([a, b, Math.round(t)]); }, p.id); for (const px of [600, 330, 280, 230, 200, 290, 310, 60, 46, 30, 44, 60, 600]) { await aim(g, p.id, px, 0); seen.push([px, (await wear(g, p.id, null)).worn]); } const ch = await g.ev(() => window.__tq1Seen); g.log('worn at', seen); g.log('changes', ch);
    say(g, seen[0][1] === 'full' && seen[2][1] === 'full' && seen[4][1] === 'low' && seen[6][1] === 'full' && seen[9][1] === 'far' && seen.at(-1)[1] === 'full', 'nearer at once, lighter only past the margin'); }
  await loss(g); });
back(); console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
