// (task SP1) Proof 2, the data: every export of the two data modules, from both builds (or both source copies), the same.
//   node tools/sp1-data.mjs --old <copy>/out --new <copy>/out        two finished builds (their own .js)
//   node tools/sp1-data.mjs --old <copy> --new <copy>                two source copies (read with the TypeScript inside VS Code)
// Values are compared as JSON with sorted keys (undefined, functions, Infinity and -0 kept apart, which plain JSON would lose); PLAY_LINES also in
// the order of its keys; and PLAY_SOURCES must be one array object, whichever file it is taken from, with nobody copying it.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
const arg = k => { const i = process.argv.indexOf('--' + k); return i > 0 ? path.resolve(process.argv[i + 1]) : null; }, OLD = arg('old'), NEW = arg('new'); if (!OLD || !NEW) { console.error('--old, --new'); process.exit(2); }
let faults = 0; const fault = (...a) => { faults++; console.log('FAULT', ...a); };
const isBuild = r => fs.existsSync(`${r}/build.json`);
let ts = null; const cache = new Map();
const loadTs = f => { if (cache.has(f)) return cache.get(f).exports; ts ??= createRequire(import.meta.url)(process.env.SP1_TS ?? 'E:/Apps/Microsoft VS Code/_/resources/app/extensions/node_modules/typescript/lib/typescript.js'); const m = { exports: {} }; cache.set(f, m);
  const js = ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: 1, target: 9 } }).outputText; vm.runInThisContext(`(function(exports,require,module){${js}\n})`, { filename: f })(m.exports, s => loadTs(path.resolve(path.dirname(f), s) + '.ts'), m); return m.exports; };
const load = async (r, name) => isBuild(r) ? await import(pathToFileURL(`${r}/src/worlds/${name}.js`).href) : fs.existsSync(`${r}/src/worlds/${name}.ts`) ? loadTs(path.resolve(`${r}/src/worlds/${name}.ts`)) : null;
const flat = v => v === undefined ? '<undefined>' : typeof v === 'function' ? '<function ' + v + '>' : typeof v === 'number' ? (Object.is(v, -0) ? '-0' : String(v)) : v === null || typeof v !== 'object' ? JSON.stringify(v) : v instanceof Map || v instanceof Set ? `<${v.constructor.name}>` + flat([...v]) : Array.isArray(v) ? '[' + v.map(flat).join(',') + ']' : '{' + Object.keys(v).sort().map(k => JSON.stringify(k) + ':' + flat(v[k])).join(',') + '}';
const differ = (a, b, at = '') => { if (flat(a) === flat(b)) return []; if (a && b && typeof a === 'object' && typeof b === 'object') { const o = []; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) o.push(...differ(a[k], b[k], `${at}.${k}`)); return o.length ? o : [at]; } return [`${at}: ${String(flat(a)).slice(0, 80)} | ${String(flat(b)).slice(0, 80)}`]; };
let n = 0; for (const name of ['first-words-play', 'first-words-run']) {
  const a = await load(OLD, name), b = await load(NEW, name), ka = Object.keys(a).filter(k => k !== '__esModule').sort(), kb = Object.keys(b).filter(k => k !== '__esModule').sort();
  if (ka.join() !== kb.join()) fault(`${name}: exports differ: only old ${ka.filter(k => !kb.includes(k))}; only new ${kb.filter(k => !ka.includes(k))}`);
  for (const k of ka) { n++; for (const d of differ(a[k], b[k], k)) fault(`${name}: ${d}`); }
  const order = (x, y, at) => { if (Array.isArray(x) || !x || typeof x !== 'object' || !y) return; if (Object.keys(x).join() !== Object.keys(y).join()) (at === 'PLAY_LINES' ? fault : console.log)(`${at === 'PLAY_LINES' ? '' : 'note: '}${name}: the keys of ${at} come in another order`); }; for (const k of ka) order(a[k], b[k], k);
}
const P = await load(NEW, 'first-words-play'), Q = await load(NEW, 'first-words-play-problems').catch(() => null);
if (Q) { if (P.PLAY_SOURCES !== Q.PLAY_SOURCES) fault('PLAY_SOURCES is two arrays'); else console.log('PLAY_SOURCES is one array, from either file'); } else console.log('note: no first-words-play-problems there (the data is not split yet)');
if (!isBuild(NEW)) { const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(`${d}/${e.name}`) : e.name.endsWith('.ts') ? [`${d}/${e.name}`] : []); const who = []; for (const f of walk(`${NEW}/src`)) { const s = fs.readFileSync(f, 'utf8'); if (!s.includes('PLAY_SOURCES')) continue; const im = /import[^;]*PLAY_SOURCES[^;]*from '([^']+)'/.exec(s); who.push(`${path.relative(NEW + '/src', f)}${im ? ' from ' + im[1] : ''}`); if (/\.\.\.PLAY_SOURCES|PLAY_SOURCES\s*(?:\.slice\(|\.concat\()|\[\.\.\.PLAY_SOURCES/.test(s)) fault(`${f} copies PLAY_SOURCES`); } console.log('PLAY_SOURCES is named in:', who.join('; ')); }
console.log(faults ? `${faults} FAULTS in ${n} exports` : `${n} exports the same`); process.exitCode = faults ? 1 : 0;
