// Task HN1: can a phone type? A finger's own touches on a page that says it is a phone; what is read is whether the line's hidden field has the keys,
// which is what a phone needs before it brings its keyboard up. No keyboard comes up on a PC: only a real phone shows that.
//   VL_CHIP=intel node tools/probes/hn1-phone.mjs <build>/out <name>      log and stills: _scratch_review/hn1/phone-<name>
import { takeLock, openGame } from './lib/player.mjs'; import fs from 'node:fs'; import path from 'node:path';
const S = 'E:/Projects/VibeLearn/_scratch_review/hn1', root = path.resolve(process.argv[2]), name = process.argv[3] ?? 'copy', out = `${S}/phone-${name}`; fs.mkdirSync(out, { recursive: true }); process.env.TMP = process.env.TEMP = S + '/tmp'; if (process.env.VL_CHIP !== 'intel') throw Error('start it with VL_CHIP=intel');
fs.writeFileSync(out + '/result.txt', ''); const put = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); console.log(s); fs.appendFileSync(out + '/result.txt', s + '\n'); }, sleep = ms => new Promise(r => setTimeout(r, ms));
// (navigator.userActivation is of no use here: Playwright's own calls count as a person's touch. So: which real event a focus happens in.)
let n = 0; const prep = page => page.addInitScript(() => { window.__focus = []; const f = HTMLElement.prototype.focus; HTMLElement.prototype.focus = function (...a) { if (this.matches?.('.say-input')) window.__focus.push({ during: window.event?.type ?? 'no event (a timer)', real: !!window.event?.isTrusted }); return f.apply(this, a); }; window.webkitSpeechRecognition ??= class { start() {} stop() { this.onend?.(); } }; });
const give = await takeLock('hn1'); try { const g = await openGame({ root, out: out + '/run', size: '844x390', query: { film: 0 }, prep }), p = g.page; try {
  const c = await p.context().newCDPSession(p); await c.send('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
  const tap = async (x, y) => { await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ id: 1, x, y }] }); await sleep(70); await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(500); };
  const see = () => p.evaluate(() => { const d = window.__vlDream, f = document.activeElement; return { open: d.line.isOpen, fieldHasTheKeys: !!f?.matches?.('.say-input'), text: d.line.text, focusCalls: window.__focus.slice(), input: document.documentElement.dataset.input ?? null }; });
  const chest = () => p.evaluate(() => { const D = window.__vlDebug, z = window.__arcade.snapshot().position, cam = D.camera, v = cam.position.clone().set(z[0], z[1] + .85, z[2]).project(cam); return [(v.x * .5 + .5) * innerWidth, (.5 - v.y * .5) * innerHeight]; });
  const shot = k => p.screenshot({ path: `${out}/${++n}-${k}.jpg`, type: 'jpeg', quality: 88 });
  for (const t = Date.now(); Date.now() - t < 40000 && !(await p.evaluate(() => window.__vlDream?.line.isOpen));) await sleep(200);
  put('1 the line that opens by itself (nobody has touched the page):', await see()); await shot('first');
  await tap(700, 60); put('2 a finger touched the picture:', await see());
  if ((await see()).open) { let q = await chest(); await tap(...q); put('3 his chest tapped (it shuts an empty line):', await see()); }
  await sleep(1200); await p.evaluate(() => { window.__focus.length = 0; }); let q = await chest(); await tap(...q); await sleep(500); const a = await see(); put('4 HIS CHEST TAPPED, the line a player opens:', a); await shot('opened');
  const box = await p.evaluate(() => window.__vlDream.line.keys ?? null);
  if (box?.r) { const r = await p.evaluate(() => { const b = document.getElementById('app').getBoundingClientRect(); return [b.x, b.y]; }); await p.evaluate(() => { window.__focus.length = 0; }); await tap(box.x + r[0], box.y + r[1]); await sleep(500); const b = await see(); put('5 the keyboard mark tapped:', b); await p.keyboard.insertText('a red kite'); await sleep(300); const d = await see(); put('6 written as a phone writes (text put into the field):', d); await shot('typed');
    put(b.fieldHasTheKeys && b.focusCalls.some(x => x.during === 'pointerup' && x.real) && d.text === 'a red kite' ? 'PASS the mark gives the line the keys, inside the finger\'s own touch, and what is written stands on it' : 'FAIL the mark'); await p.keyboard.press('Enter'); await sleep(2500); put('7 sent:', await p.evaluate(() => window.__vlPlay.things.map(x => x.word))); }
  else { put('5 there is no keyboard mark in this build'); await p.keyboard.insertText('a red kite'); await sleep(300); put('6 (says nothing of a phone: a PC can put text at a place the cursor was left, without the keys) text put in by the probe:', (await see()).text || 'NOTHING'); }
  // BP1-D1: the same line opened by a mouse and written with a keyboard
  await c.send('Emulation.setTouchEmulationEnabled', { enabled: false }); await sleep(3500); if ((await see()).open) { await p.keyboard.press('Escape'); await sleep(600); }
  for (const t = Date.now(); Date.now() - t < 15000 && !(await p.evaluate(() => window.__vlDream.canSay));) await sleep(200);
  q = await chest(); await p.mouse.move(...q); await p.mouse.down(); await sleep(70); await p.mouse.up(); await sleep(500); const m = await see(); await p.keyboard.type('kite', { delay: 90 }); await sleep(300); const m2 = await see();
  put(!m.open ? 'BP1-D1: NOT TESTED, the click did not open his line' : m2.text === 'kite' ? 'PASS BP1-D1: a mouse click on his chest gives a line that can be typed in' : 'FAIL BP1-D1: typed "kite", the line says', m.open ? m2 : '');
  put(a.open && !a.fieldHasTheKeys ? 'SO: a line opened by a finger does not take the keys by itself' : 'SO: a line opened by a finger ' + (a.open ? 'takes the keys' : 'DID NOT OPEN: this run says nothing'));
} finally { await g.close(); } } catch (e) { put('STOPPED', String(e.message).slice(0, 400)); process.exitCode = 1; } finally { give(); }
