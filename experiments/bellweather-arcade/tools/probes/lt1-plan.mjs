// Task LT1, no window: node tools/probes/lt1-plan.mjs <out folder>   prints the light plan from the data, writes it as plan.json for
// lt1-grey.py, and walks the level through the real blending (kit/light-plan.ts) with a made-up run, to see which light holds where.
import { rolldown } from 'rolldown';
import { writeFileSync, mkdirSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';
const out = resolve(process.argv[2]); mkdirSync(out, { recursive: true });
const G = process.cwd().replace(/\\/g, '/'); writeFileSync(`${out}/entry.ts`, ['kit/light-plan', 'worlds/first-words-light-plan'].map(f => `export * from '${G}/src/${f}.ts';`).join('\n') + `\nexport { FIRST_WORDS_MOODS } from '${G}/src/worlds/first-words-moods.ts'; export { CITY_MOODS } from '${G}/src/worlds/first-words-city.ts'; export { FILM } from '${G}/src/worlds/first-words-film.ts'; export * as T from 'three';`);
await (await rolldown({ input: `${out}/entry.ts`, platform: 'node', resolve: { alias: { three: `${G}/node_modules/three/build/three.module.js` } } })).write({ file: `${out}/plan.bundle.mjs`, format: 'esm' });
const M = await import(pathToFileURL(`${out}/plan.bundle.mjs`).href), { T, sunAt, FIRST_WORDS_LIGHT: S, FIRST_WORDS_LIGHT_OWN: own } = M;
const base = { ...M.FIRST_WORDS_MOODS.morning, ...M.CITY_MOODS.morning };
let bad = 0; const check = (ok, what) => { if (!ok) bad++; console.log(ok ? 'ok  ' : 'BAD ', what); };
// every key is a mood's (or the plan's own), of the same kind
for (const s of S) for (const [k, v] of Object.entries(s.light)) if (!(k in base) && !(k in own) || k in base && typeof v !== typeof base[k]) check(false, `${s.id}.${k} is no key of the morning, or of another kind`);
const today = new T.Vector3(...base.sunDir).normalize(), deg = r => r * 180 / Math.PI;
const rows = [{ id: '(today, everywhere)', sun: [deg(Math.atan2(-today.x, -today.z)), deg(Math.asin(today.y))], light: {}, eye: 'nowhere: all of it is bright' }, ...S].map(s => { const L = { ...base, ...own, ...s.light }; return { id: s.id, on: s.on, in: s.in, secs: s.secs, turn: s.turn ?? s.secs, sun: s.sun.map(v => +v.toFixed(1)), sunColor: L.sunColor, sunIntensity: L.sunIntensity, shade: L.shade, shadeK: L.shadeK, hemiSky: L.hemiSky, hemiGround: L.hemiGround, hemiIntensity: L.hemiIntensity, rim: L.rim, rimK: L.rimK, exposure: L.exposure, cloudK: L.cloudK, zenith: L.zenith, mid: L.mid, horizon: L.horizon, wall: +(L.sunIntensity / 3.4 * L.wallLight).toFixed(2), eye: s.eye, dark: s.dark, middle: s.middle, bright: s.bright }; });
writeFileSync(`${out}/plan.json`, JSON.stringify(rows, null, 1));
for (const r of rows) console.log(`${r.id.padEnd(20)} sun ${String(r.sun[0]).padStart(5)} round ${String(r.sun[1]).padStart(4)} up  ${r.sunColor} ${r.sunIntensity}  shade ${r.shade} ${r.shadeK}  fill ${r.hemiIntensity}  rim ${r.rimK}  exposure ${r.exposure}  wall ${r.wall}  in ${r.secs ?? '-'} s, turn ${r.turn ?? '-'} s | ${r.eye}`);
// the sun goes one way round
check(S.every((s, i) => !i || s.sun[0] >= S[i - 1].sun[0]), 'the sun never goes back');
// where the court's painted leaf shade (painted.ts COURT_LIGHT: two crowns 4 m up, whole within 2.1 m, gone at 4.7) falls on the paving
for (const [name, d] of [['today', today], ['morning', sunAt(S[0].sun)]]) { const c = [[-5.4, 5.8], [-3.7, -7.6]].map(([x, z]) => [x - d.x * 4 / d.y, z - d.z * 4 / d.y]); const cover = (x, z) => { const r = Math.min(...c.map(q => Math.hypot(x - q[0], z - q[1]))), u = Math.min(1, Math.max(0, (r - 2.1) / 2.6)); return 1 - u * u * (3 - 2 * u); };
  console.log(`leaf shade, ${name}: round ${c.map(q => q.map(v => v.toFixed(1)).join(',')).join(' and ')}; at Zip ${cover(-1.2, 5.6).toFixed(2)}, before the lens (z 8.5) ${cover(-1.6, 8.5).toFixed(2)}, among the people (2.5, 2.5) ${cover(2.5, 2.5).toFixed(2)}`); }
// a walk through the level: phase, step, play phase, where, seconds spent there, the light expected at the end
const W = globalThis.window = { __vlFilm: { playing: true, t: 30 }, __vlRun: { phase: 'off', step: null }, __vlPlay: { phase: 'all', regained: false, problems: [{ id: 'dark', solved: false }] } }, at = { x: 0, z: 5.6 };
const live = () => Object.fromEntries(Object.entries(base).map(([k, v]) => [k, typeof v === 'string' ? new T.Color(v) : typeof v === 'number' ? v : new T.Vector3(...v).normalize()]));
const cur = live(), put = () => { for (const [k, v] of Object.entries(live())) if (v.isColor) cur[k].copy(v); else if (v.isVector3) cur[k].copy(v); else cur[k] = v; };
let plan = M.buildLightPlan({ scenes: S, own, now: () => M.lightNow(at) }), t = 0, last = null, most = 0;
const run = secs => { for (let i = 0; i < Math.round(secs * 20); i++) { t += .05; put(); plan.over(cur, t); const e = cur.exposure * cur.sunIntensity; if (last !== null) most = Math.max(most, Math.abs(e - last)); last = e; } };
const lastCut = M.FILM.shots[M.FILM.shots.length - 1].from;
for (const [what, set, secs, want] of [
  ['the film', () => {}, 1, null], ['the film’s last cut', () => { W.__vlFilm.t = lastCut + .1; }, .1, 'morning'], ['the play', () => { W.__vlFilm.playing = false; W.__vlRun.phase = 'play'; }, 5, 'morning'],
  ['the making stops', () => { W.__vlRun.phase = 'scene'; W.__vlRun.step = 'stop'; }, 1.4, 'morning'], ['he is there', () => { W.__vlRun.step = 'come'; }, 30, 'warden'], ['colour leaves', () => { W.__vlRun.step = 'drain'; W.__vlPlay.phase = 'lost'; }, 25, 'taken'],
  ['the player again', () => { W.__vlRun.phase = 'after'; }, 12, 'emptied'], ['into the dark', () => { at.x = 2; at.z = -4; }, 4, 'dark'], ['a step back out', () => { at.z = -2.9; }, 1, 'dark'], ['up to the dark, and it is lit', () => { W.__vlPlay.problems[0].solved = true; }, 3, 'lit'], ['on, to the door', () => { at.z = -10; }, 12, 'gap'],
  ['the pool', () => { at.z = -25; }, 12, 'pool'], ['a step back', () => { at.z = -20.2; }, 2, 'pool'], ['the seal', () => { at.z = -41; }, 10, 'seal'], ['his words come back', () => { W.__vlPlay.phase = 'all'; W.__vlPlay.regained = true; }, 5, 'voice'],
  ['on the wall of water', () => { W.__vlRun.wall = { riding: true, log: [] }; at.z = -40; }, 4, 'voice'], ['along it', () => { at.z = 24; }, 16, 'evening'], ['past z 25', () => { at.z = 140; }, 1, 'evening'], ['set down', () => { W.__vlRun.wall = { riding: false, log: [{ what: 'down' }] }; at.z = -53; }, 2, 'evening'], ['the Gate', () => { W.__vlRun.phase = 'gate'; at.z = 57; }, 1, 'gate'],
]) { set(); run(secs); const s = S.find(x => x.id === want), d = s ? sunAt(s.sun).angleTo(cur.sunDir) : today.angleTo(cur.sunDir), ex = s?.light.exposure ?? base.exposure; check(plan.scene === want && d < .002 && Math.abs(cur.exposure - ex) < .002, `${what}: ${plan.scene ?? 'the place’s own'} ${JSON.stringify(plan.shares)}`); }
// a later start and a reload find their light at once
W.__vlRun.phase = 'off'; W.__vlRun.wall = undefined; W.__vlPlay.regained = false; plan = M.buildLightPlan({ scenes: S, own, now: () => M.lightNow(at) }); put(); plan.over(cur, 99); /* (LT1-R1: frames behind the title) */ W.__vlRun.phase = 'after'; W.__vlPlay.phase = 'words'; at.x = 2.5; at.z = -26; put(); plan.over(cur, 100); check(plan.scene === 'pool' && !plan.moving && Math.abs(cur.exposure - S.find(x => x.id === 'pool').light.exposure) < 1e-6, 'a start at the pool has the pool’s light in its first frame');
// standing still changes nothing
{ const a = cur.sunDir.clone(), e = cur.exposure; for (let i = 0; i < 1200; i++) { put(); plan.over(cur, 101 + i); } check(a.angleTo(cur.sunDir) < 1e-6 && Math.abs(cur.exposure - e) < 1e-9, 'twenty minutes of standing still leave the light as it was'); }
console.log(bad ? `${bad} BAD` : 'all ok'); process.exitCode = bad ? 1 : 0;
