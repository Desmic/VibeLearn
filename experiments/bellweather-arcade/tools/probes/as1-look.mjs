// Task AS1: the things he makes, said as a player says them, with stills at chosen moments. Written on the maintained player.
//   VL_CHIP=intel node tools/probes/as1-look.mjs --root <build>/out --out <folder> --size 844x390      (does each appear, does it move)
//   VL_LOOK=1     node tools/probes/as1-look.mjs --root <build>/out --out <folder> --size 1920x1080    (how it looks)
//   --words "dragon@2.5+5,bigger@4": each entry: the line, then the seconds after it at which a still is taken ("+": and again so much later).
//   "near:<round>/<up>/<far>/<name>": (task AS1) the last thing from close by.  "?3" waits 3 s. "walk" takes him a few steps, with stills on the way (what follows, follows).
// After each word it prints what was made: its triangles, whether it is a stand-in crate, whether its parts moved, and its box in the picture.
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const groups = arg('words', 'flower@2.5+2,dog@3,walk,dragon@1+3,bigger@3.5,ride@3+3,?5,many@4;cat@3,bird@3,fish@3,walk,kite@3,boat@3.5;tree@3,house@3.5,moon@3,star@3,blue dragon@3.5,red dog@3').split(';').map(q => q.split(','));   // each group opens the game afresh
const back = await takeLock('as1'); let g, G = 0;
try { for (let words of groups) { G++;
  /* (task AS1) */ const own = /^(\w+=\w+)\|/.exec(words[0]); if (own) words = [words[0].slice(own[0].length), ...words.slice(1)];   // "made=old|house@3": this group's own address (made=old, made=code: the build copy's switch, as1-wire.py)
  /* (task AS1) */ g = await openGame({ root: arg('root'), out: arg('out') + (groups.length > 1 ? '/' + G : ''), size: arg('size', '844x390'), query: { film: 0, music: 0, voices: 0, ...Object.fromEntries(new URLSearchParams(arg('query', '') + '&' + (own?.[1] ?? ''))) } });
  await g.ev(() => { const D = window.__vlDebug, T = D.THREE;
    const kids = () => window.__vlPlay.root.children.filter(c => c.type === 'Group' && c.children[0]?.type === 'Group' && !c.name);
    window.__as1 = { was: null, seen: () => kids().map(k => { let tris = 0, names = [], sig = 0; k.traverse(o => { if (o.isMesh) { tris += (o.geometry.index?.count ?? o.geometry.attributes.position.count) / 3; if (names.length < 40) names.push(o.name); } if (/Wing1L|HindL$|Tail1|WingL/.test(o.name)) sig += o.rotation.x + o.rotation.y + o.rotation.z; });
      const b = new T.Box3().setFromObject(k), s = b.getSize(new T.Vector3()), v = new T.Vector3(); let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (let i = 0; i < 8; i++) { v.set(i & 1 ? b.max.x : b.min.x, i & 2 ? b.max.y : b.min.y, i & 4 ? b.max.z : b.min.z).project(D.camera); x0 = Math.min(x0, v.x * .5 + .5); x1 = Math.max(x1, v.x * .5 + .5); y0 = Math.min(y0, .5 - v.y * .5); y1 = Math.max(y1, .5 - v.y * .5); }
      return { tris: Math.round(tris), meshes: names.length, first: names.slice(0, 5).join(' '), size: s.toArray().map(q => +q.toFixed(2)).join('x'), foot: +b.min.y.toFixed(2), turned: +sig.toFixed(3), inPicture: [x0, y0, x1, y1].map(q => +q.toFixed(2)).join(' ') }; }) }; });
  const seen = async label => { const s = await g.ev(() => window.__as1.seen()); for (const x of s.slice(-3)) g.log('  ' + label, x); if (s.length > 3) g.log('  ' + label, 'things standing', s.length); };
  await g.wait(4500);
  for (const w of words) {
    if (w.startsWith('?')) { await g.wait(+w.slice(1) * 1000); continue; }
    if (w.startsWith('near:')) {   // (task AS1) "near:160/-8/2.2/below": the last thing made, seen from 160 degrees round from its front (90: its player side), 8 degrees below level, 2.2 of its half lengths off
      const [az, el, far, name] = w.slice(5).split('/'); g.log('REMOTE camera', w, '(the picture is taken from beside the thing, not from the game\'s own camera)');
      await g.ev(([az, el, far]) => { const D = window.__vlDebug, T = D.THREE, S = D.scene, k = window.__vlPlay.root.children.filter(c => c.type === 'Group' && c.children[0]?.type === 'Group' && !c.name).at(-1); window.__as1.br ??= S.onBeforeRender; const br = window.__as1.br, main = D.camera;
        S.onBeforeRender = function (r, sc, c, ...rest) { if (c === main) { k.updateMatrixWorld(true); const b = new T.Box3().setFromObject(k), m = b.getCenter(new T.Vector3()), z = b.getSize(new T.Vector3()), f = new T.Vector3(1, 0, 0).transformDirection(k.children[0].matrixWorld), a = Math.atan2(f.z, f.x) + az * Math.PI / 180, e = el * Math.PI / 180, R = Math.max(1.9, Math.max(z.x, z.y, z.z) / 2 * far); c.position.set(m.x + Math.cos(a) * Math.cos(e) * R, Math.max(b.min.y + .12, m.y + Math.sin(e) * R), m.z + Math.sin(a) * Math.cos(e) * R); c.lookAt(m); c.updateMatrixWorld(true); } br.call(this, r, sc, c, ...rest); }; }, [+az, +el, +far]).catch(e => g.log('NEAR FAILED', e.message.slice(0, 200)));
      await g.wait(700); await g.still('near-' + name); await g.ev(() => { window.__vlDebug.scene.onBeforeRender = window.__as1.br; }); await g.wait(400); continue; }
    if (w === 'walk') { for (let i = 0; i < 3; i++) { await g.page.keyboard.down(i % 2 ? 'a' : 's'); await g.wait(500); await g.still('walk' + i + 'a'); await g.wait(450); await g.still('walk' + i + 'b'); await g.page.keyboard.up(i % 2 ? 'a' : 's'); } await g.wait(2600); await g.still('stopped'); await seen('stopped'); continue; }
    const [line, at = '3'] = w.split('@'), name = line.replace(/\s+/g, '-'); await g.say(line); let k = 0;
    for (const s of at.split('+')) { await g.wait(+s * 1000); await g.still(name + (k++ ? k : '')); await seen(line); }
  }
  await g.note('end'); if (G < groups.length) { await g.close(); g = null; }
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
