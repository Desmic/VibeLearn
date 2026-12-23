// Posts a written list of steps to a running play server, one after another, to show that the TOOL works (task BP1). It is not a player:
// whoever wrote the list knows the game, so nothing it returns is evidence of what a newcomer sees or understands.
//   node tools/playtest/drive.mjs --port 7788 --out <the server's --out folder> --steps <file.json>
// A step is an action for POST /act, or {"look":1} (GET /observe), {"until":"<place>","max":30} (wait, 6 s at a time, until the log says the
// player is there), {"get":"/trace"}, {"ask":{...}} (POST /interview; a refusal is printed, not an error). Prints each answer; writes drive.txt.
// {"walk":[x,z],"near":.6,"max":25000} goes to a spot on foot, round what stands in the way (the server needs --drive 1); "walk":"page"
// goes to Mira's page on the ground. {"face":[x,z]} only turns the view. {"say":"bell","till":"<place>","tries":3} types a line and sends it,
// again until the log says the player is there. {"find":"<words>","in":"<file of --out>"} prints the lines that hold them. (task BP1)
// A step with "must":1 that fails skips to the next {"type":"stop"}: the rest would only hold the lane.
import { appendFileSync, existsSync, readFileSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const base = `http://localhost:${arg('port', '7788')}`, out = arg('out', 'playtest'), steps = JSON.parse(readFileSync(arg('steps'), 'utf8')), sleep = ms => new Promise(r => setTimeout(r, ms));
writeFileSync(out + '/drive.txt', ''); const say = s => { console.log(s); appendFileSync(out + '/drive.txt', s + '\n'); };
const call = async (path, body) => { const r = await fetch(base + path, body ? { method: 'POST', body: JSON.stringify(body) } : {}), t = await r.text(); return { code: r.status, text: t }; };
for (let i = 0; i < 1200; i++) { try { await fetch(base + '/brief'); break; } catch { await sleep(1000); } }   // the server is up once the game has opened
const place = () => { const l = readFileSync(out + '/playlog.jsonl', 'utf8').trim().split('\n').map(x => JSON.parse(x)); return l.filter(e => e.observe || e.between).at(-1)?.[l.filter(e => e.observe || e.between).at(-1).observe ? 'observe' : 'place']; };
const placeNow = () => { const p = place(); return typeof p === 'string' ? p : p?.place; };
const stand = async () => { await call('/observe'); return readFileSync(out + '/playlog.jsonl', 'utf8').trim().split('\n').map(x => JSON.parse(x)).filter(e => e.observe).at(-1).observe; };
/** drags the view until (x, z) is ahead; returns the last look */
const face = async (x, z) => { for (let i = 0; ; i++) { const o = await stand(), w = Math.atan2(o.at[0] - x, o.at[2] - z), c = o.cam * Math.PI / 180, off = Math.atan2(Math.sin(c - w), Math.cos(c - w)); if (Math.abs(off) < .16 || i > 4) return o; await call('/act', { type: 'look', dx: Math.round(Math.max(-280, Math.min(280, off / .004))), dy: 0 }); } };
/** goes there round what is in the way (first-level.mjs, goTo): the server must run with --drive 1 */
const walk = async s => { const r = JSON.parse((await call('/act', { type: 'goTo', to: s.walk, near: s.near, max: s.max })).text), w = r.walk; if (!r.ok) return { ok: false, text: 'REFUSED ' + (r.why ?? r.error) + ' (is the server running with --drive 1?)' };
  return typeof w === 'string' ? { ok: true, text: w } : { ok: w.there, text: `${w.there ? 'there' : 'NOT THERE'} ${w.at}, ${w.off} m off${w.there ? '' : `; the ground itself ends ${w.short} m short`}` }; };
/** says a line, and again (at most `tries` times) until the player is in the place `till` */
const speak = async s => { for (let i = 1; ; i++) { for (const a of [{ type: 'key', key: 'Enter' }, { type: 'type', text: s.say }, { type: 'key', key: 'Enter' }, { type: 'wait', seconds: s.wait ?? 6 }]) await call('/act', a); const o = await stand(), ok = !s.till || new RegExp(s.till).test(o.place ?? ''); if (ok || i >= (s.tries ?? 3)) return { ok, text: `${i} time(s), now in: ${o.place}` }; } };
const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0).padStart(4) + ' s ';
let lost = false; const must = (s, ok) => { if (s.must && !ok) { lost = true; say(at() + 'LOST THE WAY: on to the stop'); } };
for (const s of steps) {
  if (lost && s.type !== 'stop') continue; lost = false;
  if (s.look) { const r = await call('/observe'); say(at() + 'LOOK ' + r.text.slice(0, 900)); }
  else if (s.until) { let n = 0; for (; n < (s.max ?? 30); n++) { const r = await call('/observe'); say(at() + 'LOOK ' + r.text.slice(0, 700)); if (new RegExp(s.until).test(placeNow() ?? '')) break; await call('/act', { type: 'wait', seconds: 6 }); } say(at() + `UNTIL ${s.until}: ${placeNow()} after ${n} waits`); must(s, new RegExp(s.until).test(placeNow() ?? '')); }
  else if (s.walk) { const w = await walk(s); say(at() + `WALK ${JSON.stringify(s.walk)} ${w.text}`); must(s, w.ok); }
  else if (s.say) { const w = await speak(s); say(at() + `SAY “${s.say}” ${w.text}`); must(s, w.ok); }
  else if (s.find) { const f = `${out}/${s.in}`, l = existsSync(f) ? readFileSync(f, 'utf8').split('\n').filter(x => x.includes(s.find)) : []; say(at() + `FIND “${s.find}” in ${s.in}: ${l.length} line(s)${l.slice(0, 6).map(x => '\n    ' + x.trim().slice(0, 260)).join('')}`); }
  else if (s.face) { await face(...s.face); say(at() + `FACE ${s.face}`); }
  else if (s.get) { const r = await call(s.get); say(at() + `GET ${s.get} ${r.code} ${r.text.length} characters\n${r.text.slice(0, s.show ?? 600)}`); }
  else if (s.ask) { const r = await call('/interview', s.ask); say(at() + `INTERVIEW ${JSON.stringify(s.ask).slice(0, 200)} -> ${r.code} ${r.text.slice(0, 400)}`); }
  else { const r = await call('/act', s); say(at() + `ACT ${JSON.stringify(s)} -> ${r.code} ${r.text.slice(0, s.type === 'stop' ? 2500 : 300)}`); }
}
