// Task SB3, the row he found: does a thing said into being throw a sun shadow (the kept map)? The first minute at the court, then two more things; each still before and after one redraw by hand.
//   VL_LOOK=1 node tools/probes/sb3-shade.mjs --root <build>/out --out <folder> --size 1920x1080 [--quality high] [--byhand] [--life]
import { openGame, takeLock } from './lib/player.mjs'; import { jpg } from './st4-jpg.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; }, has = k => process.argv.includes('--' + k), size = arg('size', '1920x1080'), back = await takeLock('SB3'); let g;
const things = () => g.ev(() => { const R = window.__vlDebug.renderer; return { frames: R.info.render.frame, draws: window.__sb3Draws, things: window.__vlPlay.world.bodies.map(b => { let casts = 0, meshes = 0; b.obj.traverse(o => { if (o.isMesh) { meshes++; if (o.castShadow) casts++; } }); return [b.id, b.word ?? b.name ?? b.kind, casts + '/' + meshes, ...b.obj.position.toArray().map(v => +v.toFixed(2))]; }) }; });
const drag = async px => { const [W, H] = size.split('x').map(Number), y = H * .3; await g.page.mouse.move(W / 2 - px / 2, y); await g.page.mouse.down(); await g.page.mouse.move(W / 2 + px / 2, y, { steps: 12 }); await g.page.mouse.up(); await g.wait(500); };
try {
  g = jpg(await openGame({ root: arg('root'), out: arg('out'), size, query: { film: 0, music: 0, voices: 0, zip: 'v5', quality: arg('quality', 'high') } }));
  // how often the kept map is drawn: the flag is set by whoever asks, and cleared by three as it draws
  await g.ev(() => { const s = window.__vlDebug.renderer.shadowMap; let v = s.needsUpdate; window.__sb3Draws = 0; Object.defineProperty(s, 'needsUpdate', { get: () => v, set: x => { if (v && !x) window.__sb3Draws++; v = x; }, configurable: true }); });
  if (!await g.until('she waits for a word', () => window.__vlDream?.canSay && window.__vlFirstAsk?.waits, 60000)) g.log('no first ask');
  for (const [i, w] of arg('words', 'dragon,house,umbrella').split(',').entries()) {
    await g.say(w); if (i === 0) await g.until('the child is done', () => !window.__vlFirstAsk || window.__vlFirstAsk.over, 60000); await g.wait(i ? 6500 : 2500); g.log('THINGS', w, await things()); await g.still(w + '-as-is');
    if (has('byhand')) { await g.ev(() => window.__vlShadowRedraw()); await g.wait(400); await g.still(w + '-redrawn'); } }
  await drag(size.startsWith('844') ? 200 : 420); await g.still('turned'); g.log('THINGS', await things());
  // the same picture with and without its shade, in the sun: the house, the dragon and the umbrella carried to the open paving before him
  if (has('sun')) { await g.ev(() => { window.__arcade.pose(-2, 8.6, -1.155, .3, 6, -1.155); for (const b of window.__vlPlay.world.bodies) if (b.kind === 'blocks') { b.obj.position.x = 1.6; b.obj.position.z = 7; }
      // (the lens held still over the open paving: the game's own drifts between two stills)
      const R = window.__vlDebug.renderer, C = window.__vlDebug.camera, own = R.render; window.__sb3Lens = [[-.6, 5.6, 12.4], [1, 0, 5.6]]; R.render = function (s, c) { if (c === C) { C.position.set(...window.__sb3Lens[0]); C.lookAt(...window.__sb3Lens[1]); C.updateMatrixWorld(true); } return own.call(R, s, c); }; });
    await g.wait(6500); g.log('THINGS', await things(), await g.ev(() => window.__vlPlay.shade.stats)); await g.still('sun-with'); await g.ev(() => { window.__sb3Lens = [[-4.5, 4.6, 8.6], [-2.4, 0, 3]]; }); await g.wait(500); await g.still('air-with');
    await g.ev(() => { window.__sb3Off = []; for (const b of window.__vlPlay.world.bodies) b.obj.traverse(o => { if (o.castShadow) { o.castShadow = false; window.__sb3Off.push(o); } }); window.__vlDebug.scene.traverse(o => { if (o.name === 'made-shade') o.material.opacity = 0; }); window.__vlShadowRedraw(); }); await g.wait(400); await g.still('air-without'); await g.ev(() => { window.__sb3Lens = [[-.6, 5.6, 12.4], [1, 0, 5.6]]; }); await g.wait(500); await g.still('sun-without');
    // what one drawing of the kept map takes, in draws and triangles (no time: the card is shared)
    g.log('ONE REDRAW', await g.ev(() => new Promise(done => { const R = window.__vlDebug.renderer, out = []; for (const o of window.__sb3Off) o.castShadow = true; const m = R.shadowMap, own = m.render; m.render = function (l, s, c) { const need = m.needsUpdate, a = R.info.render.calls, b = R.info.render.triangles; own.call(m, l, s, c); if (need && l.length) out.push({ draws: R.info.render.calls - a, triangles: R.info.render.triangles - b }); }; window.__vlShadowRedraw(); setTimeout(() => { m.render = own; done(out); }, 600); }))); }
  if (has('life')) { for (const w of ['bigger house', 'undo']) { await g.say(w); await g.wait(5500); g.log('THINGS', w, await things()); await g.still(w.replace(' ', '-')); } await g.wait(6000); g.log('AT REST', await things()); }
  console.log('SB3 SHADE DONE');
} catch (e) { console.error(e); } finally { await g?.close().catch(() => {}); back(); console.log('SB3 SHADE ENDED'); }
