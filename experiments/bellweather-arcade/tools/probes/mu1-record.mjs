// (task MU1) the level walked once with its sound (and its picture) recorded, for a person's ears. The way is feel-frames.mjs --look, without its stills (a still holds the page, and a held page starves the music).
//   VL_LOOK=1 node tools/probes/mu1-record.mjs <build copy> <out folder> [feel-frames' switches: --from film --to gate --mira name --size 1920x1080]     (--dry: writes the changed tools, opens nothing)
// Out, for each window opened: NN-sound.webm (opus, stereo), NN-events.json, and the silent picture in video/. tools/probes/mu1-mux.py puts them together and writes the list of pieces.
import { spawnSync } from 'node:child_process'; import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'; import path from 'node:path';
const [copy, out, ...more] = process.argv.slice(2), D = path.resolve(copy), O = path.resolve(out), G = path.resolve('tools/probes'), dry = more.includes('--dry'); mkdirSync(O + '/video', { recursive: true });
let p = readFileSync(G + '/lib/player.mjs', 'utf8'); const put = (s, a, b) => { if (s.split(a).length !== 2) throw Error('changed under me: ' + a.slice(0, 60)); return s.replace(a, () => b); };
p = put(p, 'stills = true, prep', 'stills = false, prep');
p = put(p, "const page = await ctx.newPage();", "const page = await ctx.newPage(), mu1From = Date.now();");
p = put(p, "    if (prep) await prep(page, folder);", `    await page.addInitScript(${JSON.stringify(readFileSync(G + '/mu1-tap.js', 'utf8'))});\n    if (prep) await prep(page, folder);`);
p = put(p, "close: async () => { try { await g.saveTrace();", `close: async () => { try { try { const n = globalThis.__mu1n = (globalThis.__mu1n ?? 0) + 1, N = ${JSON.stringify(O.replaceAll('\\', '/'))} + '/' + String(n).padStart(2, '0'), E = await ev(() => window.__mu1.stop());
        for (let i = 0; i < E.recs.length; i++) { const a = []; for (let k = 0; k < E.recs[i].size; k += 3e6) a.push(Buffer.from(await ev(([i, k]) => window.__mu1.piece(i, k, 3e6), [i, k]), 'base64')); writeFileSync(N + (i ? '-' + (i + 1) : '') + '-sound.webm', Buffer.concat(a)); }
        writeFileSync(N + '-events.json', JSON.stringify({ ...E, from: mu1From, video: await page.video()?.path().catch(() => null) })); log('SOUND', E.recs, 'late notes', E.score?.dropped); } catch (e) { log('NO SOUND KEPT', String(e).slice(0, 300)); } await g.saveTrace();`);
writeFileSync(D + '/tools/probes/lib/player-mu1.mjs', p);
let f = readFileSync(G + '/feel-frames.mjs', 'utf8'); f = put(f, "from './lib/player.mjs'", "from './lib/player-mu1.mjs'"); f = put(f, 'stills: LOOK, prep }', 'stills: false, prep }'); writeFileSync(D + '/tools/probes/feel-frames-mu1.mjs', f);
if (dry) { console.log('written, nothing opened'); process.exit(0); }
const r = spawnSync(process.execPath, [D + '/tools/probes/feel-frames-mu1.mjs', '--look', '--root', D + '/out', '--out', O + '/walk', '--who', 'mu1', ...more], { stdio: 'inherit', cwd: D, env: { ...process.env, VL_VIDEO: O + '/video' } }); process.exit(r.status ?? 1);
