// Task LN1: the play from the hand-over to the page being caught, as a player says it. Written on the maintained player.
//   node tools/probes/ln1-play.mjs --root <build>/out --out quality/ln1/<label> --size 844x390 [--film 1|skip] [--words "kite@5,bigger@5,..."] [--pick "x:y,x:y@at"] [--bird loose]
//   Filmed over CDP; one picture is kept every --every s (0.5). Each --words entry: the line, then the seconds waited after it.
//   A word written "*bird" waits until the page is loose. "?" as a word: stand still. "gpu" as a word: 4 s of GPU timer reading (nothing filmed meanwhile).
//   rows.json: at each kept picture, where each made thing stands in the picture (its box, 0..1), the page, his head, the lines on screen.
import { openGame, takeLock } from './lib/player.mjs';
import { mkdirSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const size = arg('size', '844x390'), out = arg('out'), every = +arg('every', .5), film = arg('film', '0') !== '0';
const words = arg('words', 'kite@6,bigger@5,lantern@4,twelve lanterns@6,boat@5,bird@5,star@4,bridge@4,cloud@4,dragon@5,*bird@9').split(',').map(w => { const [a, b] = w.split('@'); return [a, +(b ?? 4)]; });
const back = await takeLock('ln1'); let g;
try {
  g = await openGame({ root: arg('root'), out, size, query: { film: film ? null : 0, music: 0, voices: 0, ...Object.fromEntries(new URLSearchParams(arg('query', ''))) }, stills: false });
  await g.ev(() => {
    const D = window.__vlDebug, T = D.THREE, v = new T.Vector3(), b = new T.Box3();
    const boxOf = o => { b.makeEmpty(); o.traverse(x => { if (x.isMesh && x.visible && x.geometry.attributes.position) { x.geometry.boundingBox ?? x.geometry.computeBoundingBox(); b.union(x.geometry.boundingBox.clone().applyMatrix4(x.matrixWorld)); } }); if (b.isEmpty()) return null;
      let x0 = 9, x1 = -9, y0 = 9, y1 = -9, n = 0; for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(D.camera); if (v.z > 1) continue; n++; const x = v.x * .5 + .5, y = .5 - v.y * .5; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return n ? [x0, y0, x1, y1].map(q => +q.toFixed(2)) : 'behind'; };
    window.__ln1 = { row: () => { const P = window.__vlPlay, z = window.__arcade.snapshot().position, h = v.set(z[0], z[1] + 1.6, z[2]).project(D.camera), head = [+(h.x * .5 + .5).toFixed(2), +(.5 - h.y * .5).toFixed(2)];
      const kids = P.root.children.filter(c => c.type === 'Group' && c.children[0]?.type === 'Group' && !c.name);
      return { head, page: P.page, things: P.things.map(t => [t.word, t.members, t.at]), boxes: kids.map(boxOf), lines: (window.__vlHudWorld?.air?.drawn ?? []).filter(d => d.alpha > .1).map(d => window.__vlHudWorld.air.textOf(d.key)), line: window.__vlDream.line.isOpen ? window.__vlDream.line.text || '(open)' : null, cam: D.camera.position.toArray().map(q => +q.toFixed(2)) }; },
      pick: pts => { const R = new T.Raycaster(); let s = P0(); function P0() { let t = window.__vlPlay.root; while (t.parent) t = t.parent; return t; } D.camera.updateMatrixWorld(); return pts.map(([x, y]) => { R.setFromCamera(new T.Vector2(x * 2 - 1, 1 - y * 2), D.camera); R.camera = D.camera; let hs = []; try { hs = R.intersectObject(s, true); } catch (e) { return String(e); }
        return [x, y, hs.filter(h => { let o = h.object; while (o) { if (!o.visible) return false; o = o.parent; } return true; }).slice(0, 4).map(h => { const n = []; let o = h.object; while (o && n.length < 7) { n.push(o.name || o.type); o = o.parent; } const m = Array.isArray(h.object.material) ? h.object.material[0] : h.object.material; return h.distance.toFixed(1) + ' ' + h.point.toArray().map(q => q.toFixed(1)).join(',') + ' ' + n.join('<') + ' ' + (m?.color?.getHexString?.() ?? '') + (h.face && h.object.geometry.attributes.color ? ' v' + new T.Color().fromBufferAttribute(h.object.geometry.attributes.color, h.face.a).getHexString() : '') + ' i' + h.object.parent?.children.indexOf(h.object) + ' ' + (m?.name ?? '') + ' box ' + (() => { const b = new T.Box3().setFromObject(h.object); return [...b.min.toArray(), ...b.max.toArray()].map(q => q.toFixed(1)).join(','); })(); })]; }); },
      // every sprite or point cloud on the picture that is bright and large, with its name path and place (what is that light?)
      lights: () => { let t = window.__vlPlay.root; while (t.parent) t = t.parent; const L = []; t.traverseVisible(o => { if (!(o.isSprite || (o.isMesh && o.material?.blending === T.AdditiveBlending))) return; const m = o.material; if ((m.opacity ?? 1) < .06) return; o.getWorldPosition(v); const w = v.clone(), d = v.distanceTo(D.camera.position); v.project(D.camera); if (v.z > 1 || Math.abs(v.x) > 1 || Math.abs(v.y) > 1) return; const n = []; let q = o; while (q && n.length < 6) { n.push(q.name || q.type); q = q.parent; }
        const sc = o.getWorldScale(new T.Vector3()).y / d; if (sc > .04) L.push([+(v.x * .5 + .5).toFixed(2), +(.5 - v.y * .5).toFixed(2), 'size ' + sc.toFixed(2), 'op ' + (m.opacity ?? 1).toFixed(2), m.color?.getHexString?.(), w.toArray().map(x => +x.toFixed(1)).join(' '), n.join('<')]); }); return L; },
      // what the made things cost: the same picture drawn with them and without, turn about (GPU timer, and the script's own ms)
      gpu: async () => { const r = D.renderer, gl = r.getContext(), ext = gl.getExtension('EXT_disjoint_timer_query_webgl2'); if (!ext) return 'no timer'; const kids = window.__vlPlay.root.children.filter(c => c.type === 'Group' && c.children[0]?.type === 'Group' && !c.name && c.visible), got = { with: [], without: [] }, cpu = { with: [], without: [] }, draws = {};
        for (let i = 0; i < 30; i++) for (const k of ['with', 'without']) { for (const c of kids) c.visible = k === 'with'; const q = gl.createQuery(), a = performance.now(); gl.beginQuery(ext.TIME_ELAPSED_EXT, q); window.__arcade.draw(); gl.endQuery(ext.TIME_ELAPSED_EXT); const ms = performance.now() - a; draws[k] = r.info.render.calls; for (const c of kids) c.visible = true;
          for (let n = 0; n < 200; n++) { await new Promise(f => requestAnimationFrame(f)); if (gl.getQueryParameter(q, gl.QUERY_RESULT_AVAILABLE)) break; } const ns = gl.getQueryParameter(q, gl.QUERY_RESULT), bad = gl.getParameter(ext.GPU_DISJOINT_EXT); gl.deleteQuery(q); if (!bad && i > 3) { got[k].push(ns / 1e6); cpu[k].push(ms); } }
        const med = a => +[...a].sort((x, y) => x - y)[a.length >> 1]?.toFixed(3); return { things: kids.length, gpuWith: med(got.with), gpuWithout: med(got.without), gpuCost: +(med(got.with) - med(got.without)).toFixed(3), drawMsWith: med(cpu.with), drawMsWithout: med(cpu.without), draws, n: got.with.length }; },
    };
  });
  mkdirSync(out + '/f', { recursive: true });
  const cdp = await g.page.context().newCDPSession(g.page); let last = -9, t0 = 0, n = 0, busy = false; const rows = [];
  cdp.on('Page.screencastFrame', async f => { cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {}); const t = f.metadata.timestamp; if (!t0) t0 = t; if (t - last < every - .02 || busy) return; last = t; busy = true; const name = `${String(n++).padStart(4, '0')}-${(t - t0).toFixed(1)}.jpg`; writeFileSync(`${out}/f/${name}`, Buffer.from(f.data, 'base64')); try { rows.push({ f: name, ...(await g.ev(() => window.__ln1.row())) }); } catch {} busy = false; });
  const [W, H] = size.split('x').map(Number), roll = () => cdp.send('Page.startScreencast', { format: 'jpeg', quality: 80, maxWidth: W, maxHeight: H, everyNthFrame: 1 }), cut = () => cdp.send('Page.stopScreencast');
  if (film) { await g.until('film', () => window.__vlFilm.playing, 60000); if (arg('film') === 'skip') { await g.wait(9000); await g.page.keyboard.press('Shift'); await roll(); await g.ev(() => window.__vlFilm.skip()); }
    await g.page.waitForFunction(() => window.__vlFilm.t > 57 || !window.__vlFilm.playing, null, { timeout: 170000 }); if (arg('film') !== 'skip') await roll(); await g.page.waitForFunction(() => !window.__vlFilm.playing, null, { timeout: 60000 }); await g.wait(5500); }
  else { await roll(); await g.wait(4500); }
  const pick = arg('pick', ''); if (pick) for (const r of await g.ev(p => window.__ln1.pick(p), pick.split(',').map(s => s.split(':').map(Number)))) g.log('pick', r);
  for (const [w, secs] of words) {
    if (w === 'gpu') { await cut(); await g.wait(500); g.log('GPU', await g.ev(s => window.__ln1.gpu(s), secs)); await roll(); continue; }
    if (w === 'lights') { for (const r of await g.ev(() => window.__ln1.lights())) g.log('light', r); await g.wait(secs * 1000); continue; }
    if (w.startsWith('pick ')) { for (const r of await g.ev(p => window.__ln1.pick(p), w.slice(5).split(';').map(s => s.split(':').map(Number)))) g.log('pick', r); continue; }
    if (w.startsWith('*')) await g.until('loose', () => window.__vlPlay.page.state !== 'waiting', 90000);
    if (w !== '?') { await g.say(w.replace('*', '')); g.log('  picture', n); }
    await g.wait(secs * 1000); await g.note('after ' + w);
  }
  await cut(); writeFileSync(out + '/rows.json', JSON.stringify(rows)); g.log('pictures', n);
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
