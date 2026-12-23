// Task JN1: rows set and made in the running game, with a still of the ghost and stills after it.
//   VL_CHIP=intel node tools/probes/jn1-play.mjs --root <build>/out --out <folder> --steps "star+dark@g+1+2"      (what it does)
//   VL_LOOK=1     node tools/probes/jn1-play.mjs --root <build>/out --out <folder> --size 1920x1080 --steps "..."  (how it looks)
// Steps, by commas; groups by ";" (each opens the game afresh; "q=pf3=gap" as a group's first step adds to its address):
//   star+dark@g+1+.4   the row; then g: a still of its ghost, and stills so many seconds after the making, each after the one before
//                      (an x among the seconds: the loss comes there, and a still of what it leaves)
//   ~bell+cloud        only the ghost, then the row is emptied      say kite    said aloud (say paper crane@1+3: stills after it)   near rooster@1.9   walks up to it, two stills   ?2   wait      go 1.7,-2.4    walk there
//   lose               the loss, and what follows it, to where words are his again (reaches into the game)     walk    a few steps    face 1.7,-9    turn to
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const groups = arg('steps').split(';').map(q => q.split(/,(?!-?[\d.]+(?:,|$|;))/).map(x => x.trim())), back = await takeLock('jn1'); let g, G = 0;
// (the run opens his say line by itself, at the start and after the loss: every key would be written into it)
const shut = () => g.ev(() => { if (window.__vlDream.line.isOpen) window.__vlPlay.closeLine(); });
const set = async row => {
  await shut();
  for (let i = 0; i < 5 && !(await g.ev(() => window.__vlPlay.pieces.wheel.isOpen)); i++) { await g.page.keyboard.down('Space'); await g.wait(600); await g.page.keyboard.up('Space'); await g.wait(700); }
  if (!(await g.ev(() => window.__vlPlay.pieces.wheel.isOpen))) { g.log('THE WHEEL DID NOT OPEN'); await g.why(); return false; }
  // (a piece he may not have gathered in this short run is handed to the wheel as his word)
  const r = await g.ev(ws => { const p = window.__vlPlay.pieces, W = p.wheel, M = { running: 'run', raised: 'lift', clapping: 'clap', ringing: 'ring' }, P = { run: { alive: .6 }, lift: { floats: .7, tall: .6 }, clap: { rings: .6 }, ring: { rings: 1 } }; return ws.map((w, i) => { const m = M[w], own = !m && !ws.slice(0, i).includes(w) && p.pieces.find(x => x.id === 'w:' + w); return own ? p.pick(own.id) : W.add({ id: `jn1:${w}:${i}`, kind: m ? 'moment' : 'word', word: w, tex: null, at: 0, ...(m ? { adds: { motion: m, props: P[m] } } : {}) }); }); }, row);
  g.log('row', row.join(' '), r); await g.wait(900); return true;
};
const told = async () => { const s = await g.ev(() => { const p = window.__vlPlay, i = window.__vlDebug.renderer.info.render; return { joins: p.joins?.state, things: p.things.map(t => `${t.word} x${t.members} [${Object.entries(t.props).filter(([, v]) => v >= .5).map(([k, v]) => k + v).join(' ')}]`), solved: p.problems.filter(x => x.solved).map(x => x.id + ':' + x.how), phase: p.phase, riding: p.riding, rowAt: +(p.playClock - p.rowAt).toFixed(1), says: document.querySelector('.bark')?.textContent }; }); g.log('  ', s); };
try { for (let steps of groups) { G++; const q = steps[0].startsWith('q=') ? steps.shift().slice(2) : '';
  g = await openGame({ root: arg('root'), out: arg('out') + (groups.length > 1 ? '/' + G : ''), size: arg('size', '844x390'), query: { film: 0, music: 0, voices: 0, ...Object.fromEntries(new URLSearchParams(q)) } });
  await g.wait(q.includes('pf3') ? 6000 : 4500);
  for (const s of steps) {
    if (s.startsWith('?')) { await g.wait(+s.slice(1) * 1000); continue; }
    if (s.startsWith('say ')) { const [text, ats] = s.slice(4).split('@'); await g.say(text); if (!ats) { await g.wait(2200); continue; } let k = 0; for (const a of ats.split('+')) { await g.wait(+a * 1000); await g.still(`said-${text.replace(/ /g, '-')}-${k++}`); } await told(); continue; }
    if (s.startsWith('near ')) { await shut(); const [w, d = '1.9'] = s.slice(5).split('@'); for (let i = 0; i < 2; i++) { const p = await g.ev(w => { const j = window.__vlPlay.joins.state.filter(x => x.word === w).pop(), z = window.__arcade.snapshot().position; return j ? { at: j.at[0], z: [z[0], z[2]] } : null; }, w); if (!p) { g.log('NOT THERE: ' + w); break; } g.log('near', p); const [x, , z] = p.at, fx = p.z ? p.z[0] - x : 0, fz = p.z ? p.z[1] - z : 1, n = Math.hypot(fx, fz) || 1; if (n > +d + .4 || !p.z) await g.goTo(x + fx / n * +d, z + fz / n * +d); await g.face(x, z); await g.wait(900); await g.still(`near-${w}-${i}`); } continue; }
    if (s.startsWith('strip ')) { const [, n, c = '10', gap = '150'] = s.match(/^strip (\S+?)(?:@(\d+)x(\d+))?$/) ?? []; await g.strip(n, +c, +gap); await told(); continue; }   // strip sheep@12x200: so many stills in a row, so many ms between
    if (s.startsWith('go ')) { await shut(); await g.goTo(...s.slice(3).split(',').map(Number)); continue; }
    if (s.startsWith('face ')) { await g.face(...s.slice(5).split(',').map(Number)); await g.wait(500); continue; }
    if (s === 'walk') { await shut(); for (const k of ['s', 'a']) { await g.page.keyboard.down(k); await g.wait(700); await g.page.keyboard.up(k); } await g.wait(600); await g.still('walked'); continue; }
    if (s === 'lose') { g.log('REMOTE the loss (F8), then he walks to the page'); await shut(); await g.page.keyboard.press('F8'); await g.wait(3500); await shut(); const p = await g.ev(() => window.__vlPlay.page.ground); if (p) await g.goTo(p[0], p[2]); await g.until('the page is read', () => window.__vlPlay.phase === 'words', 12000); await shut(); continue; }
    if (s.startsWith('~')) { const row = s.slice(1).split('+'); if (await set(row)) { await g.still('ghost-' + row.join('-')); } await g.ev(() => { const W = window.__vlPlay.pieces.wheel; W.clear(); W.open(false); }); await g.wait(500); continue; }
    const [r, at = '1.5'] = s.split('@'), row = r.split('+'), name = row.join('-'); let ats = at.split('+'); if (!(await set(row))) continue;
    if (ats[0] === 'g') { await g.still('ghost-' + name); ats = ats.slice(1); }
    await g.page.keyboard.press('Enter'); let k = 0; for (const a of ats) { if (a === 'x') { g.log('REMOTE the loss (F8) while it stands or grows'); await g.page.keyboard.press('F8'); await g.wait(250); } else await g.wait(+a * 1000); await g.still(`${name}-${k++}`); } await told();
  }
  await g.note('end'); await told(); if (G < groups.length) { await g.close(); g = null; }
} } catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
