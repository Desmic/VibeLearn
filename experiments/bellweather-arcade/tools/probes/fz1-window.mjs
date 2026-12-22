// (task FZ1) long frames in the opening film's own time: node tools/probes/fz1-window.mjs <run folders>. The game's clock and the film's part ways when the film
// stands on its last lab line, so each run is lined up on the cut to board 5 (film 44.0 s, src/worlds/first-words-film.ts) read from its recorder.
import { execFileSync } from 'node:child_process';
const run = (d, ...a) => execFileSync('node', ['tools/trace.mjs', d + '/trace.json', ...a], { encoding: 'utf8', maxBuffer: 1e8 }).split('\n');
for (const d of process.argv.slice(2)) { const boards = run(d, '--kind', 'run').filter(l => /film board/.test(l)).map(l => [+l.trim().split(/\s+/)[0], l.split('film board')[1].trim()]), cut = boards.find(b => /4 -> 5/.test(b[1])), end = boards.find(b => /5 -> null/.test(b[1])), off = 44 - cut[0];
  const f = run(d, '--long-frames', '--over', '33.5').map(l => l.match(/^\s*([\d.]+)\s+\S+\s+\d+\s+frame\s+(\d+) ms(.*)/)).filter(Boolean).map(m => ({ t: +m[1] + off, ms: +m[2], built: +(m[3].match(/built (\d+)/)?.[1] ?? 0) }));
  const w = (a, b) => { const x = f.filter(q => q.t >= a && q.t < b); return `${x.length} over 33.5, ${x.filter(q => q.ms > 50).length} over 50, ${x.filter(q => q.ms > 100).length} over 100, worst ${x.sort((p, q) => q.ms - p.ms).slice(0, 5).map(q => `${q.ms}@${q.t.toFixed(1)}${q.built ? '*' : ''}`).join(' ')}`; };
  console.log(`${d.split('/').pop()}  offset ${off.toFixed(2)}, film ends ${end ? (end[0] + off).toFixed(1) : '?'}\n   45 to 65: ${w(45, 65)}\n   9 to 45: ${w(9, 45)}`); }
