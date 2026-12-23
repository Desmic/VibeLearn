// Task MI1: where one can stand in the court, and who stands there, on any build (a logic run).  VL_CHIP=intel node tools/probes/mi1-map.mjs <build>/out
import { openGame, takeLock } from './lib/player.mjs'; import { writeFileSync } from 'node:fs';
const S = 'E:/Projects/VibeLearn/_scratch_review/mi1'; process.env.TMP = process.env.TEMP = S + '/tmp';
const back = await takeLock('mi1');
try { const g = await openGame({ root: process.argv[2], out: S + '/map', query: { film: 0 }, stills: false });
  const m = await g.ev(() => { const W = window.__arcade.walkable, rows = []; for (let z = -13; z <= 10; z += .5) { let r = ''; for (let x = -9; x <= 10; x += .5) r += W(x, z) ? '.' : '#'; rows.push(String(z).padStart(5) + ' ' + r); }
    const folk = []; let top = window.__vlPlay.root; while (top.parent) top = top.parent; top.traverse(o => { if (o.userData.person) { const p = o.position; o.parent.updateMatrixWorld(true); const e = o.matrixWorld.elements; folk.push([o.name, o.userData.person.who, +e[12].toFixed(1), +e[14].toFixed(1), o.visible]); } }); return { rows, folk, say: Object.keys(window.__vlDream) }; });
  writeFileSync(S + '/map.txt', m.rows.join('\n') + '\n' + m.folk.map(f => f.join(' ')).join('\n')); console.log(m.rows.join('\n')); console.log(m.folk.map(f => f.join(' ')).join(' | ')); await g.close();
} finally { back(); }
