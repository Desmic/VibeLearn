// (task HN1) Every action of the first level against every kind of hand: touch, keys, mouse, pad. Each filled cell names the line of
// source that answers it; an empty one is a gap. The script holds the exact piece of source for each cell and looks it up, so a cell
// whose code was changed or moved says so loudly instead of going quietly wrong.
//   node tools/hands-table.mjs                    the source as it stands
//   node tools/hands-table.mjs --src <copy>/src   another tree (HN1's wired build copy)
//   ... --gaps   only the gaps          exit code 1: a piece of source is gone
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const arg = n => { const i = process.argv.indexOf(n); return i < 0 ? null : process.argv[i + 1]; };
const src = path.resolve(arg('--src') ?? path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src'));
const files = new Map(), read = f => { if (!files.has(f)) { const p = path.join(src, f); files.set(f, fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null); } return files.get(f); };
const walk = d => fs.readdirSync(path.join(src, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? (e.name === 'vendor' ? [] : walk(path.join(d, e.name))) : e.name.endsWith('.ts') ? [path.join(d, e.name).split(path.sep).join('/')] : []);
const joined = !!read('main.ts')?.includes('hands.game({');   // (src/hands.ts does nothing until main.ts calls it)

// at(file, piece): answered there. hn(file, piece): answered there once hands.ts is joined to the game. A plain string: what answers it when no line of ours does.
const at = (f, s) => ({ f, s }), hn = (s, f = 'hands.ts') => ({ f, s, hn: true }), no = null, /* (HN1-R3, HN1-R7) another task's line: before that task has landed it is missing from a clean checkout, which is said, and is no fault */ of = (task, c) => ({ ...c, task }), both = c => ({ touch: c, mouse: c });
const ENTER = 'the browser presses the lit row on Enter', HAND = 'straight onto it';
const T = 'title.ts', M = 'main.ts', D = 'dream/dream.ts', L = 'kit/say-line.ts', P = 'city/pieces-place.ts', I = 'city/inward-place.ts', Y = 'city/play.ts', R = 'city/wall-ride-try.ts';
const click = at(T, ".title-menu')!.addEventListener('click'"), tapE = hn("tapKey('KeyE');"), menu = hn('function menuStep('), press = hn('row(w)?.click();'), esc = at(M, "if(e.code==='Escape'){e.preventDefault()");
const ground = at(M, 'if(steady)return tapGround(r.ray);'), drag = at(M, 'yaw-=(e.clientX-dragging.x)*.004*lookK'), chestUp = of('QM2', at(D, "openLine(e.pointerType !== 'mouse')")), chestSend = at(D, 'if (line.text.trim()) send(line.text); else line.close(false);');
const hold = at(P, 'if (allowed() && onChest(e.clientX, e.clientY)) hold ='), film = at('opening-film.ts', "(e.type === 'pointerdown' || e.type === 'keydown') && t > FILM.skipAfter) skip()"), wake = at('sfx.ts', "for (const ev of ['pointerdown', 'pointerup', 'click', 'keydown'])");
const ROWS = [
  ['THE TITLE'],
  ['walk the rows', { touch: HAND, keys: at(T, "menuEl.addEventListener('keydown'"), mouse: at(T, "menuEl.addEventListener('pointerover'"), pad: menu }],
  ['press a row (Start, Continue, Settings, Sound)', { ...both(click), keys: ENTER, pad: press }],
  ['wake the sound', { ...both(wake), keys: wake, pad: hn('hasBeenActive') }, "pad: a pad's press reaches the sound as a click; whether Chrome counts it as a touch needs a real pad"],
  ['full screen', { touch: at(T, "root.addEventListener('pointerdown', () => tryLandscape()"), keys: "the browser's own F11", mouse: no, pad: no }, 'asked for on a phone only'],
  ['THE FILM, THE LAB, THE SCENES'],
  ['go past the film', { ...both(film), keys: film, pad: hn("key('keydown', 'Enter'); } return; }") }, "after 2.5 s; becomes holding, with FM1's kit/hold-to-pass.ts: the pad's button sends the key down and up as it is held"],
  ['go past a scene seen before', { touch: no, keys: no, mouse: no, pad: no }, 'SV1, with the same kit file'],
  ['THE COURT AND THE WAY'],
  ['walk', { touch: at('kit/joystick.ts', 'v.x = Math.cos(a) * s; v.y = -Math.sin(a) * s;'), keys: at(M, 'keys.add(e.code);guideTargetT=null}'), mouse: ground, pad: hn('join(j: Joystick): Joystick') }, 'mouse: a click on the ground'],
  ['walk slowly', { touch: at(M, 'm>=.55?1:Math.max(.4,m/.55*.6)'), keys: at(M, "stickSpeed=keys.has('Shift')?.45:1"), mouse: no, pad: hn('hands.padWalks?', M) }],
  ['walk to a place pointed at', { ...both(ground), keys: 'not needed: he is walked', pad: 'not needed: he is walked' }],
  ['look round', { ...both(drag), keys: hn('kx * F.keyTurn'), pad: hn('vx * F.look.across') }],
  ['look up and down', { ...both(drag), keys: no, pad: hn('vy * F.look.updown') }],
  ['come nearer, go back', { touch: hn('createPinch(o.canvas'), keys: hn('g.nearer(kz * F.near * dt)'), mouse: at(M, 'zoom=T.MathUtils.clamp(zoom+e.deltaY*.006'), pad: hn("Number(cross === 'Up') - Number(cross === 'Down')") }],
  ['be shown the way (a tap on him)', { ...both(at('hud-world.ts', 'guide.point();')), keys: no, pad: hn('G.point(); return; }') }],
  ['use the thing beside him', { ...both(at(M, 'const thing=guide.tapTargetFor(r)')), keys: at(M, "if(e.code==='KeyE'&&!e.repeat&&guide?.actNow())"), pad: tapE }],
  ['jump', { touch: no, keys: no, mouse: no, pad: no }, 'JG1'],
  ['glide', { touch: no, keys: no, mouse: no, pad: no }, 'JG1'],
  ['HIS LINE'],
  ['open it', { ...both(chestUp), keys: at(D, 'if (openLine(false)) { e.preventDefault()'), pad: hn("if (from === 'walk' && w === 'walk') dream()!.open(true);") }, 'it also opens by itself about a second after control is given (first-run.ts)'],
  ['write letters', { touch: { ...at(D, 'lineKeys.takeKeys?.(); return; }'), opt: true }, keys: at(L, "input.addEventListener('input', () => handlers.change(input.value))"), mouse: of('SB3', at(L, 'if (letter) { keyed = true;')), pad: no }, "touch: every line a finger opens leaves the phone's keyboard down (his first, opened by a timer, asks for it without a finger); the small keyboard's mark (SB3, QM2) is the way to write; mouse: a click opens it and the first letter typed takes it (BP1-D1); pad: the proposal in HN1's notes"],
  ['walk with W while it is open and empty', { touch: 'the thumb stick walks', keys: of('MI1', at('city/mira-welcome.ts', "if (dead || !e.repeat || play.phase !== 'all' || !/^Key[WASD]$/")), mouse: 'not its work', pad: "the stick walks" }, "keys: MI1's, held not tapped, and not in the player's game until MI1's wiring lands; the arrow keys walk today"],
  ['add a word that stands round him', { ...both(at(Y, "o.line.setText((cur ? cur + ' ' : '') + word); sfx.tap();")), keys: no, pad: hn('p!.tapFan(lit)') }],
  ['change one word of his last sentence', { ...both(at(Y, "if (row === 'b') { swapAt = +a;")), keys: no, pad: hn('p!.tapFan(lit)') }],
  ['take back a word', { touch: no, keys: of('SB3', at(L, "if (e.key !== 'Enter' && e.key !== 'Backspace') return; keyed = true;")), mouse: no, pad: hn('ws.pop(); l!.setText(') }],
  ['say it', { ...both(chestSend), keys: at(L, "if (e.key === 'Enter' && !e.isComposing) { e.preventDefault(); handlers.send(input.value); }"), pad: hn("if (l!.text.trim()) dream()!.send(l!.text);") }],
  ['shut it', { ...both(chestSend), keys: at(L, "else if (e.key === 'Escape') { e.preventDefault(); handlers.cancel(); }"), pad: hn('sfx.pop(); } else l!.close(false); }') }, 'touch and mouse: only an empty one'],
  ['talk standing still', { ...both(at(D, 'if (downMic) startMic();')), keys: hn("startTalk('key')"), pad: hn("startTalk('pad'); return;") }, 'touch and mouse: the mark on his open line hears one phrase, and it is sent by hand'],
  ['talk while he walks: hold, speak, let go', { touch: no, keys: hn("startTalk('key')"), mouse: no, pad: hn("startTalk('pad'); return;") }, "touch: the held thumb is written and OFF (HAND_FEEL.thumbTalk), Desmic's to decide: a thumb may only be resting (HN1-R6). The mark on his open line is a finger's way to talk"],
  ['talk on a ride', { touch: no, keys: no, mouse: no, pad: no }, 'his line cannot open while a thing carries him (canOpen)'],
  ['THE WHEEL'],
  ['catch a moment, open the wheel', { ...both(hold), keys: at(P, "allowed() && !o.line.isOpen) { e.preventDefault(); hold = {"), pad: hn("free(); key('keydown', K.chest);") }, 'keys: Space today; F once JG1 has landed (its reader, kit/leap-ask.ts, turns a real F into this Space, and Space itself jumps)'],
  ['turn it', { touch: at(P, 'if (Math.abs(d) > 1e-4) wheel.turn(d);'), keys: at(P, "wheel.turn(e.code === 'KeyQ' ? .55 : -.55)"), mouse: at(P, 'wheel.turn(-e.deltaY * .0022)'), pad: hn('wheel.turn(-R.x * F.wheel * dt)') }],
  ['set the first picture in the row', { ...both(at(P, "if (h.what === 'piece')")), keys: at(P, 'else if (wheel.front) { wheel.add(wheel.front);'), pad: hn('P.pick(P.wheel.front.id)') }],
  ['set a second and a third', { ...both(at(P, "if (h.what === 'piece')")), keys: hn('if (e.code === K.set) {'), pad: hn('P.pick(P.wheel.front.id)') }, 'keys: with one picture in the row, Enter and Space make it: today a row of two cannot be set from a keyboard'],
  ['take one back', { ...both(at(P, "else if (h.what === 'row')")), keys: hn('else if (n) { P.wheel.removeAt(n - 1); sfx.pop(); } return; }'), pad: hn('if (n) { P.wheel.removeAt(n - 1); sfx.pop(); } else P.close();') }],
  ['make it', { ...both(at(P, "else if (h.what === 'centre')")), keys: at(P, 'if (wheel.row.length) makeRow(); else if (wheel.front)'), pad: hn('if (n) P.make(); else P.close();') }],
  ['shut it', { ...both(at(P, 'if (!h) { wheel.open(false); return; }')), keys: at(P, "if (e.code === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); wheel.open(false);"), pad: hn('sfx.pop(); } else P.close(); }') }],
  ['say a picture instead', { ...both(at(P, 'if (onMicMark(x, y)) { startMic(); return; }')), keys: hn("if (door === 'wheel') {"), pad: hn("if (door === 'wheel') {") }],
  ['THE POOL AND THE SEAL'],
  ['touch a speaker', { ...both(at(I, 'if (Math.hypot(e.clientX - sx, e.clientY - sy) < 70)')), keys: at(I, 'const S = near(); if (S) { touch(S);'), pad: tapE }],
  ['say one of his guesses', { ...both(at(I, 'if (hit) { e.stopPropagation(); e.preventDefault(); sayGhost(hit);')), keys: at(I, '/^[1-4]$/.test(e.key)'), pad: hn('p!.inward.sayGhost(x)') }],
  ['say it aloud', { touch: no, keys: hn("p!.inward.sayTyped(t)"), mouse: no, pad: hn("p!.inward.sayTyped(t)") }],
  ['THE RIDES'],
  ['get on a thing he made', { touch: 'walk onto it', keys: 'walk onto it', mouse: 'walk onto it', pad: 'walk onto it' }, 'play.ts, "takes him for a ride"; it goes its own way and is not steered'],
  ['steer the ride on the wall', { ...both(at(R, 'if (drag) { const r = 54')), keys: at(R, "k('KeyD', 'ArrowRight') - k('KeyA', 'ArrowLeft')"), pad: hn('__vlHands?.stick()', R) }, "LW1's workbench (?wallride=1), not yet in the player's game; there it takes main.ts's one `input`, which carries the pad through join()"],
  ['PAUSE'],
  ['pause', { ...both(at(M, "get('pause').addEventListener('click',()=>pause(!paused))")), keys: esc, pad: hn('P.close(); pauseClick(); return;'.replace('P.close', 'pieces.close')) }],
  ['walk the card', { touch: HAND, keys: at('kit/menu-tabs.ts', "card.addEventListener('keydown'"), mouse: HAND, pad: menu }],
  ['press a row', { touch: HAND, keys: ENTER, mouse: HAND, pad: press }],
  ['move a slider', { ...both(at('kit/settings.ts', "r.addEventListener('input'")), keys: "the browser moves it with the arrows", pad: hn("r.stepUp(); else r.stepDown();") }],
  ['go back to the game', { ...both(at(M, "get('resume').addEventListener('click',()=>pause(false))")), keys: esc, pad: hn("key('keydown', 'Escape'); return; }") }],
  ['the window goes away: all is let go', { touch: at('kit/joystick.ts', "for (const ev of ['pointerup', 'pointercancel', 'lostpointercapture'])"), keys: at(M, "window.addEventListener('blur',()=>{keys.clear()"), mouse: at(M, "window.addEventListener('pointercancel',stopDrag,true)"), pad: hn("window.addEventListener('blur', letGo)") }],
];
const HANDS = ['touch', 'keys', 'mouse', 'pad'], gone = [], gaps = [], notes = []; let all = null;
function cell(c, what, hand) {
  if (!c) return { gap: true, text: '-' }; if (typeof c === 'string') return { text: '(' + c + ')' };
  const find = f => { const t = read(f), i = t === null ? -1 : t.indexOf(c.s); return i < 0 ? 0 : t.slice(0, i).split('\n').length; };
  let f = c.f, n = find(f); if (c.hn && !joined) return { gap: true, text: '-', soon: true }; if (c.opt && !n) return { gap: true, text: '-' };
  if (!n && !c.hn) { all ??= walk(''); f = all.find(x => find(x)); if (f) { n = find(f); notes.push(`MOVED: "${what}" by ${hand}: from ${c.f} to ${f}`); } }
  if (!n && c.task) { notes.push(`NOT HERE YET: "${what}" by ${hand}: ${c.task}'s line in ${c.f}`); return { gap: true, text: `- (${c.task})` }; }
  if (!n) { gone.push(`"${what}" by ${hand}: not in ${c.f} any more: ${c.s}`); return { text: '!! GONE' }; } return { text: `${f}:${n}` };
}
const out = [];
for (const [what, by, note] of ROWS) { if (!by) { out.push([what]); continue; }
  const cs = HANDS.map(h => cell(by[h], what, h)), miss = HANDS.filter((_, i) => cs[i].gap); if (miss.length) gaps.push([what, miss, note, HANDS.filter((_, i) => cs[i].soon)]); out.push([what, ...cs.map(c => c.text), note ?? '']); }
const refs = [], short = t => { if (t.length <= 27) return t; let i = refs.indexOf(t); if (i < 0) i = refs.push(t) - 1; return `[${i + 1}]`; };
console.log(`The first level, action by hand. Source: ${src.split(path.sep).join('/')}; src/hands.ts is ${joined ? 'JOINED to the game' : 'not joined to the game (its answers count as gaps)'}\n`);
if (!process.argv.includes('--gaps')) {
  const pad = (s, n) => s + ' '.repeat(Math.max(1, n - s.length)), W0 = 48; console.log(pad('', W0) + HANDS.map(h => pad(h.toUpperCase(), 29)).join(''));
  for (const r of out) console.log(r.length === 1 ? '\n' + r[0] : (pad('  ' + r[0], W0) + r.slice(1, 5).map(t => pad(short(t), 29)).join('')).trimEnd() + (r[5] ? '\n      ' + r[5] : ''));
  if (refs.length) console.log('\n' + refs.map((t, i) => `[${i + 1}] ${t}`).join('\n'));
}
const cells = gaps.reduce((n, g) => n + g[1].length, 0);
console.log(`\nGAPS: ${cells} cells in ${gaps.length} of ${ROWS.filter(r => r[1]).length} actions`);
for (const [what, miss, , soon] of gaps) console.log(`  ${what}: ${miss.map(m => soon.includes(m) ? m + '*' : m).join(', ')}`); if (gaps.some(g => g[3].length)) console.log('  (* answered in src/hands.ts, once main.ts calls it)');
console.log(`
FREE, for a jump and a glide with no button that stays on the screen (JG1):
  pad    Y (triangle): kept for it in worlds/first-words-hands.ts. Also free: LB, LT, RT, both sticks pressed.
  keys   Space is the jump's (agreed 23 Dec): his chest goes to F, which JG1's reader turns into the page's own Space; on the OPEN wheel Space still adds and makes. Free: C, V, G, T, B.
  mouse  the right button and the middle one. A double click on the ground walks him twice, no more.
  touch  a second quick tap or a flick up of the stick's own thumb; a flick up on the open picture. Two fingers are the pinch.`);
for (const n of notes) console.log(n); if (gone.length) { console.log('\n!!!! GONE: ' + gone.length + ' piece(s) of source this table stands on were changed or removed. Mend the row.'); for (const x of gone) console.log('  ' + x); process.exitCode = 1; }
