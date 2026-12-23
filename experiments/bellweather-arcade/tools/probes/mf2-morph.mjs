// Task MF2 (from mr1-morph.mjs, with --size): one person of the scene held, near, with the face's shapes set by hand: what a face can be brought to.
//   VL_LOOK=1 node tools/probes/mf2-morph.mjs --root <build>/out --out <dir> --at 41 --who actor-woman --set "now;smile=-1;smile=-2;smile=-1,press=1"
import { openGame, takeLock } from './lib/player.mjs';
import { writeFileSync } from 'node:fs';
const arg = (n, d) => { const i = process.argv.indexOf('--' + n); return i < 0 ? d : process.argv[i + 1]; };
const out = arg('out'), give = await takeLock('mf2'); let g;
setTimeout(async () => { console.log('too long: closed'); if (g) await g.close().catch(() => {}); process.exit(1); }, 200000).unref();
try {
  g = await openGame({ root: arg('root'), out, size: arg('size', '844x390'), query: { film: 0, run: 'warden' }, stills: false });
  await g.page.waitForFunction(t => window.__vlRun.t >= t, +arg('at', 41), { timeout: 120000, polling: 16 });
  const r = await g.ev(async ([who, sets, dist]) => {
    const A = window.__arcade, D = window.__vlDebug, T = D.THREE, cam = D.camera; A.hold(true); await new Promise(r => setTimeout(r, 150));
    let p = D.scene.getObjectByName(who); while (p.parent && !p.userData.person) p = p.parent; let head; const ms = []; p.traverse(o => { if (o.isBone && o.name === 'Head') head = o; if (o.morphTargetInfluences) ms.push(o); });
    const h = head.getWorldPosition(new T.Vector3()), q = head.getWorldQuaternion(new T.Quaternion()), f = new T.Vector3(0, 0, -1).applyQuaternion(q);
    const gl = document.querySelector('canvas[data-engine]') ?? [...document.querySelectorAll('canvas')].sort((a, b) => b.width * b.height - a.width * a.height)[0], out = [];
    for (const s of sets.split(';')) { if (s !== 'now') for (const kv of s.split(',')) { const [n, v] = kv.split('='); /* lid: shut by v (Mira: 44.98 degrees by lidOver 1.08); ball: the eye's size */ if (n === 'lid' || n === 'ball') { p.traverse(b => { if (n === 'lid' && /^Lid[LR]$/.test(b.name)) b.quaternion.setFromAxisAngle(new T.Vector3(1, 0, 0), -v * 44.98 * 1.08 * Math.PI / 180); if (n === 'ball' && /^Eye[LR]$/.test(b.name)) { b.quaternion.identity(); b.scale.setScalar(+v); } }); continue; } for (const m of ms) { const i = m.morphTargetDictionary[n]; if (i !== undefined) m.morphTargetInfluences[i] = +v; } }
      A.frame([h.x + f.x * +dist, h.y + .12, h.z + f.z * +dist], [h.x, h.y + .08, h.z]); const c = document.createElement('canvas'); c.width = innerWidth; c.height = innerHeight; c.getContext('2d').drawImage(gl, 0, 0, c.width, c.height);
      out.push({ s, d: c.toDataURL('image/jpeg', .9), inf: ms.map(m => [m.name, Object.fromEntries(Object.entries(m.morphTargetDictionary).map(([n, i]) => [n, +m.morphTargetInfluences[i].toFixed(2)]))]) }); }
    A.frame(null); return out;
  }, [arg('who'), arg('set', 'now'), arg('dist', '.8')]);
  r.forEach((s, i) => { writeFileSync(`${out}/${i}.jpg`, Buffer.from(s.d.split(',')[1], 'base64')); g.log(i, s.s, JSON.stringify(s.inf)); });
} finally { if (g) await g.close(); give(); }
process.exit(0);
