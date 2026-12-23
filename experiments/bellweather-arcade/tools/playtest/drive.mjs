// Posts a written list of steps to a running play server, one after another, to show that the TOOL works (task BP1). It is not a player:
// whoever wrote the list knows the game, so nothing it returns is evidence of what a newcomer sees or understands.
//   node tools/playtest/drive.mjs --port 7788 --out <the server's --out folder> --steps <file.json>
// A step is an action for POST /act, or {"look":1} (GET /observe), {"until":"<place>","max":30} (wait, 6 s at a time, until the log says the
// player is there), {"get":"/trace"}, {"ask":{...}} (POST /interview; a refusal is printed, not an error). Prints each answer; writes drive.txt.
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const base = `http://localhost:${arg('port', '7788')}`, out = arg('out', 'playtest'), steps = JSON.parse(readFileSync(arg('steps'), 'utf8')), sleep = ms => new Promise(r => setTimeout(r, ms));
writeFileSync(out + '/drive.txt', ''); const say = s => { console.log(s); appendFileSync(out + '/drive.txt', s + '\n'); };
const call = async (path, body) => { const r = await fetch(base + path, body ? { method: 'POST', body: JSON.stringify(body) } : {}), t = await r.text(); return { code: r.status, text: t }; };
for (let i = 0; i < 1200; i++) { try { await fetch(base + '/brief'); break; } catch { await sleep(1000); } }   // the server is up once the game has opened
const place = () => { const l = readFileSync(out + '/playlog.jsonl', 'utf8').trim().split('\n').map(x => JSON.parse(x)); return l.filter(e => e.observe || e.between).at(-1)?.[l.filter(e => e.observe || e.between).at(-1).observe ? 'observe' : 'place']; };
const placeNow = () => { const p = place(); return typeof p === 'string' ? p : p?.place; };
const t0 = Date.now(), at = () => ((Date.now() - t0) / 1000).toFixed(0).padStart(4) + ' s ';
for (const s of steps) {
  if (s.look) { const r = await call('/observe'); say(at() + 'LOOK ' + r.text.slice(0, 900)); }
  else if (s.until) { let n = 0; for (; n < (s.max ?? 30); n++) { const r = await call('/observe'); say(at() + 'LOOK ' + r.text.slice(0, 700)); if (new RegExp(s.until).test(placeNow() ?? '')) break; await call('/act', { type: 'wait', seconds: 6 }); } say(at() + `UNTIL ${s.until}: ${placeNow()} after ${n} waits`); }
  else if (s.get) { const r = await call(s.get); say(at() + `GET ${s.get} ${r.code} ${r.text.length} characters\n${r.text.slice(0, s.show ?? 600)}`); }
  else if (s.ask) { const r = await call('/interview', s.ask); say(at() + `INTERVIEW ${JSON.stringify(s.ask).slice(0, 200)} -> ${r.code} ${r.text.slice(0, 400)}`); }
  else { const r = await call('/act', s); say(at() + `ACT ${JSON.stringify(s)} -> ${r.code} ${r.text.slice(0, s.type === 'stop' ? 2500 : 300)}`); }
}
