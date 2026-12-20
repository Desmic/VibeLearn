// Meshy (meshy.ai, Desmic's Pro plan since 20 Dec 2026): one small command line for its API v2, so that every
// generation leaves its request, its cost and its provenance on disk. Setup and settings: docs/research/MESHY-SETUP-20261220.md
//
//   node tools/meshy.mjs balance
//   node tools/meshy.mjs library [--category DailyActions] [--search wave]      (free) action_id, name, category
//   node tools/meshy.mjs run <endpoint> <request.json> --name <slug>             endpoint: multi-image-to-3d | image-to-3d |
//                                    text-to-3d | retexture | remesh | rigging | rigging/check | animations | <any v2 path>
//   node tools/meshy.mjs fetch <endpoint> <task-id> --name <slug>                re-download a task inside its 3 days
//
// A request file is the JSON body. A string value that starts with "@" names a local file (relative to this game folder);
// it is sent as a data: URI, so nothing has to be hosted. Results are downloaded at once (Meshy deletes them after 3 days)
// into <repo>/assets/third-party/meshy/<yyyymmdd>/<slug>-<task id>/ (git-ignored) with task.json and PROVENANCE.txt.
// The key is read from .env here or in a folder above (MESHY_API_KEY=msy_...) and is never printed.
import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import path from 'node:path';

const BASE = 'https://api.meshy.ai/openapi/v2';
const args = process.argv.slice(2);
const flag = (n, d = '') => { const i = args.indexOf('--' + n); return i >= 0 ? args[i + 1] : d; };
const pos = args.filter((a, i) => !a.startsWith('--') && !(i > 0 && args[i - 1].startsWith('--')));

const key = (() => {
  if (process.env.MESHY_API_KEY) return process.env.MESHY_API_KEY.trim();
  for (let d = process.cwd(), i = 0; i < 6; i++, d = path.dirname(d)) {
    const f = path.join(d, '.env'); if (!existsSync(f)) continue;
    const m = readFileSync(f, 'utf8').match(/^\s*MESHY_API_KEY\s*=\s*(\S+)/mi); if (m) return m[1].trim();
  }
  return '';
})();
if (!key) { console.error('No key: put MESHY_API_KEY=msy_... in a .env file here or in a folder above.'); process.exit(1); }
const repoRoot = (() => { for (let d = process.cwd(), i = 0; i < 6; i++, d = path.dirname(d)) if (existsSync(path.join(d, '.git'))) return d; return process.cwd(); })();

const sleep = ms => new Promise(r => setTimeout(r, ms));
async function api(method, p, body) {
  const r = await fetch(p.startsWith('http') ? p : BASE + p, { method, headers: { Authorization: 'Bearer ' + key, ...(body ? { 'Content-Type': 'application/json' } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const text = await r.text(); let json = null; try { json = JSON.parse(text); } catch { /* not json */ }
  return { status: r.status, headers: r.headers, json, text };
}
const MIME = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.glb': 'model/gltf-binary', '.fbx': 'application/octet-stream', '.mp4': 'video/mp4', '.mov': 'video/quicktime', '.webm': 'video/webm' };
const sources = [];
/** "@file" strings become data: URIs; the provenance keeps the path and hash instead */
function inline(v) {
  if (typeof v === 'string' && v.startsWith('@')) {
    const f = path.resolve(v.slice(1)); const buf = readFileSync(f);
    sources.push({ path: path.relative(repoRoot, f).replace(/\\/g, '/'), bytes: buf.length, sha256: createHash('sha256').update(buf).digest('hex') });
    return `data:${MIME[path.extname(f).toLowerCase()] || 'application/octet-stream'};base64,${buf.toString('base64')}`;
  }
  if (Array.isArray(v)) return v.map(inline);
  if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, inline(x)]));
  return v;
}
/** every http(s) URL inside the task's output, with a file name from its place in the object */
function urls(o, trail = [], out = []) {
  if (typeof o === 'string') { if (/^https?:\/\//.test(o)) out.push({ name: trail.join('.'), url: o }); }
  else if (Array.isArray(o)) o.forEach((x, i) => urls(x, [...trail, String(i)], out));
  else if (o && typeof o === 'object') for (const [k, x] of Object.entries(o)) urls(x, [...trail, k], out);
  return out;
}
const extOf = u => { const m = new URL(u).pathname.match(/\.([a-z0-9]{2,5})$/i); return m ? '.' + m[1].toLowerCase() : ''; };

async function poll(endpoint, id) {
  for (let n = 0; ; n++) {
    let r; try { r = await api('GET', `/tasks/${id}`); }   // v2 reads every kind of task at /tasks/{id}
    catch (e) { console.error('poll: network error, retrying:', e.message); if (n > 60) throw e; await sleep(8000); continue; }
    const t = r.json?.result ?? r.json; if (r.status !== 200 || !t) { console.error('poll', r.status, r.text.slice(0, 300)); if (r.status === 404 || n > 60) throw new Error('gave up polling'); await sleep(8000); continue; }
    process.stdout.write(`\r${t.status} ${t.progress ?? ''}%   `);
    if (['SUCCEEDED', 'FAILED', 'CANCELED', 'EXPIRED'].includes(t.status)) { process.stdout.write('\n'); return t; }
    await sleep(Math.max(3, Number(r.headers.get('retry-after')) || 5) * 1000);
  }
}
async function save(endpoint, task, name, request) {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const dir = path.join(repoRoot, 'assets', 'third-party', 'meshy', day, `${name}-${task.id}`); mkdirSync(dir, { recursive: true });
  writeFileSync(path.join(dir, 'task.json'), JSON.stringify(task, null, 2));
  const got = [];
  for (const u of urls(task).filter(u => !/thumbnail|preview/i.test(u.name) || /thumbnail/i.test(u.name))) {
    const file = u.name.replace(/[^a-z0-9._-]+/gi, '_') + extOf(u.url);
    try { const r = await fetch(u.url); if (!r.ok) throw new Error('HTTP ' + r.status); const b = Buffer.from(await r.arrayBuffer()); writeFileSync(path.join(dir, file), b); got.push(`${file}  ${b.length} bytes  sha256 ${createHash('sha256').update(b).digest('hex')}`); }
    catch (e) { got.push(`${file}  NOT DOWNLOADED (${e.message})`); }
  }
  const prov = [`Meshy API v2, ${new Date().toISOString()}, tools/meshy.mjs`, `endpoint: POST ${BASE}/${endpoint}`, `task: ${task.id}  status: ${task.status}`,
    `consumed_credits: ${task.consumed_credits ?? task.credits ?? 'not reported'}`, `expires_at: ${task.expires_at ?? 'not reported'}`,
    'licence: Meshy Pro (paid): customer-owned, private; Terms 3.2, read 20 Dec 2026; do not strip embedded identifiers (2.4)',
    'request (local files shown as path and hash):', JSON.stringify(request, null, 2), 'local sources:', ...sources.map(s => `  ${s.path}  ${s.bytes} bytes  sha256 ${s.sha256}`), 'files:', ...got.map(g => '  ' + g), ''].join('\n');
  writeFileSync(path.join(dir, 'PROVENANCE.txt'), prov);
  appendFileSync(path.join(repoRoot, 'assets', 'third-party', 'meshy', 'LOG.txt'), `${new Date().toISOString()}  ${endpoint}  ${name}  ${task.id}  ${task.status}  credits ${task.consumed_credits ?? '?'}\n`);
  console.log(`${task.status}: ${got.length} files in ${path.relative(repoRoot, dir)}`); if (task.task_error?.message) console.log('error:', task.task_error.message);
  return dir;
}

const cmd = pos[0];
if (cmd === 'balance') {
  const r = await api('GET', '/balance'); console.log(r.status, JSON.stringify(r.json ?? r.text.slice(0, 300)));
} else if (cmd === 'library') {
  const q = new URLSearchParams(); for (const k of ['category', 'sub_category', 'search']) if (flag(k)) q.set(k, flag(k));
  const r = await api('GET', '/animations/library' + (q.size ? '?' + q : ''));
  const list = r.json?.result ?? r.json?.animations ?? r.json; if (!Array.isArray(list)) { console.log(r.status, r.text.slice(0, 600)); process.exit(1); }
  for (const a of list) console.log([a.action_id, a.name, a.category, a.sub_category, a.rig_type].join('\t'));
  console.error(`${list.length} entries`);
} else if (cmd === 'run') {
  const endpoint = pos[1], file = pos[2], name = flag('name', path.basename(file || 'task', '.json'));
  const request = JSON.parse(readFileSync(file, 'utf8')); const body = inline(request);
  const r = await api('POST', '/' + endpoint, body);
  const id = r.json?.result?.id ?? r.json?.result ?? r.json?.id;
  if (r.status >= 300 || !id || typeof id !== 'string') { console.error('create failed:', r.status, r.text.slice(0, 600)); process.exit(1); }
  console.log('task', id);
  mkdirSync(path.join(repoRoot, 'assets', 'third-party', 'meshy'), { recursive: true });
  appendFileSync(path.join(repoRoot, 'assets', 'third-party', 'meshy', 'LOG.txt'), `${new Date().toISOString()}  ${endpoint}  ${name}  ${id}  CREATED\n`);
  // rigging/check answers at once in some versions: a task with no status is saved as it is
  const task = await poll(endpoint, id); await save(endpoint, task, name, request); if (task.status !== 'SUCCEEDED') process.exit(2);
} else if (cmd === 'fetch') {
  const task = await poll(pos[1], pos[2]); await save(pos[1], task, flag('name', 'fetched'), { refetched: pos[2] });
} else { console.error('usage: balance | library [--category X] [--search Y] | run <endpoint> <request.json> --name <slug> | fetch <endpoint> <task-id> --name <slug>'); process.exit(1); }
