// (task VO1) The cast sheet (src/worlds/first-words-cast-sheet.ts) printed, checked and planned. No service, no card, no browser, no voice file changed.
//   node tools/vo1-sheet.mjs                     reads src/ directly (no build needed); writes quality/vo1/sheet.md and run-plan.md
//   node tools/vo1-sheet.mjs --root out          the same from a compiled build
//   node tools/vo1-sheet.mjs --keys <folder>     also one file of clip keys for each day and model (for tools/voice.mjs --keys)
//   node tools/vo1-sheet.mjs --listen <file>     also the listening page, from clips and masters that exist (the sound is inside the page)
//   --day 9   lines planned a day for each model (ten requests, one kept for a failure)
// Leaves with 1 when something on the sheet is wrong.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { registerHooks, stripTypeScriptTypes } from 'node:module';
import { pathToFileURL, fileURLToPath } from 'node:url';
import path from 'node:path';
const arg = k => { const i = process.argv.indexOf(k); return i > 0 ? process.argv[i + 1] : null; };
const root = arg('--root'), DAY = +(arg('--day') ?? 9);
if (!root) registerHooks({   // the source as it stands: types taken off, "./x" found as "./x.ts"
  resolve(spec, ctx, next) { if (/^\.\.?\//.test(spec) && ctx.parentURL?.endsWith('.ts') && !/\.\w+$/.test(spec)) { const u = new URL(spec + '.ts', ctx.parentURL); if (existsSync(fileURLToPath(u))) return { url: u.href, format: 'module', shortCircuit: true }; } return next(spec, ctx); },
  load(url, ctx, next) { return url.endsWith('.ts') ? { format: 'module', source: stripTypeScriptTypes(readFileSync(fileURLToPath(url), 'utf8'), { mode: 'strip' }), shortCircuit: true } : next(url, ctx); },
});
const load = p => import(pathToFileURL(path.resolve(root ?? '.', 'src', p + (root ? '.js' : '.ts'))).href);
const S = await load('worlds/first-words-cast-sheet'), V = await load('worlds/first-words-voice'), K = await load('kit/voice');
const json = f => JSON.parse(readFileSync(f, 'utf8')), clips = json('public/voice/manifest.json').clips, listed = json('public/voice/lines.json').lines;
const cast = S.SHEET_CAST, spoken = t => K.cleanText(V.FIRST_WORDS_SPOKEN[t] ?? t);
const by = c => !c ? '?' : c.engine === 'open' ? 'open' : c.model ? 'lite' : 'main', NAME = { main: 'hosted, main', lite: 'hosted, Lite', open: 'open model' };
const all = [...S.CAST_SHEET, ...S.ZIP_SHEET].map(r => { const c = cast[r.speaker], text = K.cleanText(r.text), key = c && K.clipKey(c, spoken(text), r.direction);
  // (a clip made before the line had a direction still plays while the table has none)
  return { ...r, text, c, key, by: by(c), clip: !!clips[key] }; });
const rows = all.filter(r => r.speaker !== 'Zip'), zip = all.filter(r => r.speaker === 'Zip');

// ── checks ──
const wrong = [], note = [];
for (const r of all) { if (!r.c) wrong.push(`no cast entry: ${r.speaker} "${r.text}"`); if (!r.text) wrong.push(`an empty line: ${r.speaker}, ${r.where}`); if (!r.direction && !r.clip) wrong.push(`no direction: ${r.speaker} "${r.text}"`); if (/[{}]/.test(r.text)) wrong.push(`a word is still to be dropped in: "${r.text}"`); }
for (const t of S.CAST_TAGS) if (!all.some(r => r.text === K.cleanText(t.text)) || !t.text.includes(t.before)) wrong.push(`a tag with no place to go: ${t.tag} before "${t.before}" in "${t.text}"`);
// the game finds a direction by the words alone: one text said two ways can have only one of them
const ways = new Map(); for (const r of all) if (r.direction) { const m = ways.get(r.text) ?? new Map(); m.set(r.direction, [...(m.get(r.direction) ?? []), r.speaker]); ways.set(r.text, m); }
for (const [t, m] of ways) { const d = K.noteFor(V.FIRST_WORDS_DIRECTION, t); if (d && !m.has(d)) m.set(d, ['(the table today)']); if (m.size > 1) note.push(`two directions for "${t}": ` + [...m].map(([d, w]) => `${w.join(', ')}: ${d}`).join(' | ')); }
// clips that would fall silent if this sheet's directions and voices went in
const mute = []; for (const l of listed) if (clips[l.key]) { const m = ways.get(l.shown), was = K.noteFor(V.FIRST_WORDS_DIRECTION, l.shown) ?? '', c = cast[l.speaker];
  const k = K.clipKey(c, l.text, m && !m.has(was) ? [...m.keys()][0] : was); const live = V.FIRST_WORDS_CAST[l.speaker] && K.clipKey(V.FIRST_WORDS_CAST[l.speaker], l.text, was) === l.key; if (live && k !== l.key) mute.push(`${l.speaker} "${l.shown}" (${l.key}, ${l.from})`); }
for (const m of mute) note.push('a clip that falls silent if the sheet goes in: ' + m);
const names = new Map(); for (const r of rows) if (r.c && r.state !== 'silent' && r.by !== 'open' && !/^inward-/.test(r.speaker)) names.set(r.c.voice, (names.get(r.c.voice) ?? new Set()).add(r.speaker));
for (const [v, s] of names) if (s.size > 1) note.push(`one hosted voice, ${s.size} speakers: ${v}: ${[...s].join(', ')}`);

// ── the plan ──
const todo = rows.filter(r => r.state === 'ready' && !r.clip), days = { main: [], lite: [] };
for (const m of ['main', 'lite']) { const q = todo.filter(r => r.by === m); while (q.length) days[m].push(q.splice(0, DAY)); }
const holds = all.filter(r => r.by === 'open' && r.state !== 'silent' && !r.clip);
const cell = s => String(s ?? '').replace(/\|/g, '/').replace(/\s+/g, ' ');
const tagged = t => S.CAST_TAGS.filter(x => K.cleanText(x.text) === t).reduce((a, x) => a.replace(x.before, `${x.tag} ${x.before}`), t);
const state = r => r.clip ? 'has a clip' : r.state === 'ready' ? 'ready' + (r.heard ? '; heard when ' + r.heard : '') : `${r.state}: ${r.why}` + (r.heard ? '; heard when ' + r.heard : '');
const table = rs => { let n = 0, g = '', out = ''; for (const r of rs) { if (r.group !== g) { g = r.group; out += `\n### ${g}\n\n| # | Speaker | Line | How | Where | Acted by | State | Key |\n| --- | --- | --- | --- | --- | --- | --- | --- |\n`; }
  out += `| ${++n} | ${r.speaker}${r.who && r.who !== r.speaker ? ` (${r.who})` : ''} | ${cell(tagged(r.text)).replace(/</g, '&lt;')} | ${cell(r.direction)} | ${cell(r.where)} | ${NAME[r.by]}, ${r.c?.voice} | ${cell(state(r))} | ${r.key} |\n`; } return out; };
const count = rs => { const o = { ready: 0, waits: 0, silent: 0, clip: 0 }; for (const r of rs) o[r.clip ? 'clip' : r.state]++; return o; }, says = c => `${c.ready} ready, ${c.waits} waiting, ${c.silent} silent on purpose, ${c.clip} with a clip already`;
const head = 'Written by `tools/vo1-sheet.mjs` from `src/worlds/first-words-cast-sheet.ts`. A proposal; nobody has acted or heard any of it.\n';
mkdirSync('quality/vo1', { recursive: true });
const voices = Object.entries(S.CAST_NEW).map(([k, c]) => `| ${k} | ${S.CAST_WHO[k] ?? ''} | ${c.voice}, ${NAME[by(c)]} | ${c.style} | ${rows.filter(r => r.speaker === k && r.state !== 'silent').length} |`).join('\n');
writeFileSync('quality/vo1/sheet.md', `# The cast sheet (task VO1)\n\n${head}\nEverybody but Zip: ${rows.length} rows, ${says(count(rows))}.\nZip: ${zip.length} rows, ${says(count(zip))}.\n\n## Proposed voices\n\n| Speaker | Who | Voice | Style | Lines |\n| --- | --- | --- | --- | --- |\n${voices}\n\n## People who change voice\n\n| Person | From | To | Why |\n| --- | --- | --- | --- |\n${S.CAST_MOVES.map(m => `| ${m.who} | ${m.from} | ${m.to} | ${m.why} |`).join('\n')}\n\n## What the checks say\n\n${[...wrong.map(w => '- WRONG: ' + w), ...note.map(w => '- ' + w)].join('\n') || '- nothing'}\n\n## Everybody but Zip\n${table(rows)}\n## Zip (the open model, voice A)\n${table(zip)}`);
let plan = `# The run plan (task VO1)\n\n${head}\nTen requests a day for each hosted model; ${DAY} lines planned and one request kept for a failure (if none fails, the next day's first line goes).\n`;
for (let d = 0; d < Math.max(days.main.length, days.lite.length); d++) { plan += `\n## Day ${d + 1}\n\n| Model | Speaker | Line |\n| --- | --- | --- |\n`; for (const m of ['main', 'lite']) for (const r of days[m][d] ?? []) plan += `| ${m === 'main' ? 'main' : 'Lite'} | ${r.speaker} | ${cell(tagged(r.text)).replace(/</g, '&lt;')} |\n`; }
const hz = holds.filter(r => r.state === 'ready');
plan += `\n## On the card (a hold the supervisor grants)\n\nReady, everybody but Zip: ${hz.filter(r => r.speaker !== 'Zip').map(r => `${r.speaker}: "${r.text}"`).join('; ') || 'none'}.\nWaiting: ${holds.filter(r => r.state === 'waits' && r.speaker !== 'Zip').map(r => `${r.speaker}: "${r.text}" (${r.why})`).join('; ') || 'none'}.\nZip, ready, by group: ${Object.entries(hz.filter(r => r.speaker === 'Zip').reduce((o, r) => (o[r.group] = (o[r.group] ?? 0) + 1, o), {})).map(([g, n]) => `${g}: ${n}`).join('; ')}.\n`;
writeFileSync('quality/vo1/run-plan.md', plan);
if (arg('--keys')) { const D = arg('--keys'); mkdirSync(D, { recursive: true }); for (const m of ['main', 'lite']) days[m].forEach((rs, i) => writeFileSync(path.join(D, `day-${i + 1}-${m}.txt`), rs.map(r => r.key).join(','))); }

// ── the listening page ──
if (arg('--listen')) {
  const F = arg('--listen'), P = path.join(path.dirname(F), '..', 'pitch.json'), num = existsSync(P) ? json(P) : {}, esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const sound = f => `data:audio/${f.endsWith('.wav') ? 'wav' : 'mpeg'};base64,${readFileSync(f).toString('base64')}`;
  const words = new Map(listed.map(l => [l.key, l.shown])), clip = (k, f = path.join('public/voice', clips[k].file), t = words.get(k), n = num[k]) => `<figure><figcaption>${esc(t ?? '(an older line; its words are not in the list)')}</figcaption><audio controls preload="none" src="${sound(f)}"></audio><small>${k}${n ? ` · ${n.secs} s · middle pitch ${n.hz} Hz · master ${n.db} dB` : ''}</small></figure>`;
  const WANT = { Mira: ['9a5385a7', '7da31692', '52ab9bcc'], Kid: ['57f6eaaa'], Warden: ['9ef3255d', 'f142f1b4', 'b5cb9319'] }, has = s => WANT[s] ?? listed.filter(l => l.speaker === s && clips[l.key]).sort((a, b) => Math.abs(a.text.length - 34) - Math.abs(b.text.length - 34)).slice(0, 3).map(l => l.key);
  const next = s => rows.filter(r => r.speaker === s && r.state !== 'silent' && !r.clip), lines = s => `<ul>${next(s).map(r => `<li>${esc(tagged(r.text))} <i>${esc(r.direction)}</i>${r.state === 'waits' ? ` <b>waits: ${esc(r.why)}</b>` : ''}</li>`).join('')}</ul>`;
  const block = (s, title, from = s) => { const h = has(from).filter(k => clips[k]); return `<section><h2>${esc(title)}</h2><div class="two"><div><h3>${h.length ? 'What there is' : 'Nothing to hear yet'}</h3>${h.map(k => clip(k)).join('')}${S.CAST_NEW[s] ? `<p>Proposed: <b>${S.CAST_NEW[s].voice}</b>, ${NAME[by(S.CAST_NEW[s])]}. ${esc(S.CAST_WHO[s] ?? '')}</p>` : ''}</div><div><h3>What comes next</h3>${lines(s)}</div></div></section>`; };
  const H = 'authoring/voice/hosted-gate', pair = Object.keys(clips).filter(k => clips[k].speaker === 'Gate' && existsSync(`${H}/${k}.wav`) && words.has(k)).sort((a, b) => words.get(a).length - words.get(b).length).slice(0, 4);
  const others = [...new Set(rows.map(r => r.speaker))].filter(s => !['Mira', 'Kid', 'inward-seal', 'Gate', 'Town'].includes(s) && next(s).length), known = others.filter(s => has(s).length), fresh = others.filter(s => !has(s).length);
  mkdirSync(path.dirname(F), { recursive: true });
  writeFileSync(F, `<!doctype html><html lang="en"><meta charset="utf-8"><title>Voices to listen to</title><style>body{font:16px/1.5 Georgia,serif;background:#1d1730;color:#f6efe2;margin:0 auto;max-width:1100px;padding:24px}h1,h2{color:#ffd36b;font-weight:600}section{border-top:1px solid #574a78;padding:8px 0 18px}.two{display:grid;grid-template-columns:1fr 1fr;gap:28px}figure{margin:0 0 14px}audio{width:100%;height:34px}small{color:#b9acd6}i{color:#c9bfe0}h3{font-size:15px;color:#8ff0dc}</style>
<h1>Voices to listen to</h1><p>Everything here was recorded before today; nothing new has been made. Nobody but you can hear it, so the numbers under each clip are all we know.</p>
<section><h2>The Gate: which of the two?</h2><p>The same words by both. Its one line in the level, “What are you after?”, waits for your answer. (The hosted one is the untouched recording, the other the game's copy, so the loudness differs.)</p>${pair.map(k => `<div class="two"><div><h3>The hosted voice</h3>${clip(k, `${H}/${k}.wav`, words.get(k), num['hosted-gate/' + k])}</div><div><h3>The one in the game (made on your PC)</h3>${clip(k)}</div></div>`).join('')}</section>
<section><h2>Mira and the child, side by side</h2><p>Both use the same hosted voice today. The child is to get one of their own.</p><div class="two"><div><h3>Mira</h3>${has('Mira').map(k => clip(k)).join('')}<h3>What comes next</h3>${lines('Mira')}</div><div><h3>The child</h3>${has('Kid').map(k => clip(k)).join('')}<p>Proposed: <b>${S.CAST_NEW.Kid.voice}</b>.</p><h3>What comes next</h3>${lines('Kid')}</div></div></section>
${block('inward-seal', 'The seal (the Warden’s own voice, before the game deepens it)', 'Warden')}${known.map(s => block(s, s)).join('')}<section><h2>Nothing to hear yet</h2></section>${fresh.map(s => block(s, s)).join('')}</html>`);
  console.log('listening page:', path.resolve(F));
}
console.log(`everybody but Zip: ${rows.length} rows, ${says(count(rows))}`); console.log(`Zip: ${zip.length} rows, ${says(count(zip))}`);
console.log(`to act: main ${todo.filter(r => r.by === 'main').length} (${days.main.length} days), Lite ${todo.filter(r => r.by === 'lite').length} (${days.lite.length} days), open ${todo.filter(r => r.by === 'open').length}`);
for (const n of note) console.log('note:', n); for (const w of wrong) console.log('WRONG:', w);
process.exitCode = wrong.length ? 1 : 0;
