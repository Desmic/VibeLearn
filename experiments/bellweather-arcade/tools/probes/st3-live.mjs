// Task ST3: a window played by hand, one move at a time, from a file of moves (one JSON array a line) that can grow while it is open.
//   VL_LOOK=1 node tools/probes/st3-live.mjs --root <build>/out --out <folder> --size 844x390 --moves <file> [--query "pf3=inward"] [--idle 100] [--max 15]
// moves: ["key","e"] ["hold","w",800] ["tap",x,y] (px) ["go",x,z] ["face",x,z] ["look",x,z] ["wait",ms] ["say","kite"] ["shot","name"] ["strip","name",n,gapMs]
//   ["tapGhost","frog"] and ["tapThing","lily"] press the page where that word or thing is drawn (a finger, at a place the picture shows)
//   ["sheet","name",n,gapMs,cols] n stills into one picture; ["ev","js"] ["ghost","w"] ["touch","id"] ["until","js",ms] ["state"] ["quit"]
// It ends after --idle seconds without a new move, or --max minutes, so it never keeps the card. Last line: "ST3 LIVE ENDED".
import fs from 'node:fs'; import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 ? process.argv[i + 1] : d; };
const file = arg('moves'), out = arg('out'), size = arg('size', '844x390'), idle = +arg('idle', 100) * 1000, max = +arg('max', 15) * 60000; let g = null;
const back = await takeLock('st3');
try {
  // --pad 1: a pretend pad (as rd1-again.mjs), window.__pad = { on, axes, b }
  const prep = arg('pad') ? page => page.addInitScript(() => { const P = window.__pad = { on: false, axes: [0, 0, 0, 0], b: new Array(17).fill(0) }; Object.defineProperty(Navigator.prototype, 'getGamepads', { configurable: true, value: () => P.on ? [{ index: 0, id: 'Pretend pad (STANDARD GAMEPAD)', connected: true, mapping: 'standard', axes: P.axes.slice(), buttons: P.b.map(v => ({ pressed: v > .5, touched: v > 0, value: v })) }, null, null, null] : [null, null, null, null] }); }) : undefined;
  g = await openGame({ root: arg('root'), out, size, ...(prep ? { prep } : {}), query: { film: 0, music: 0, voices: 0, zip: 'v5', ...Object.fromEntries(new URLSearchParams(arg('query', ''))) } });
  const P = g.page, jpg = (n, q = 82) => P.screenshot({ path: `${out}/${n}.jpg`, type: 'jpeg', quality: q }), t0 = Date.now(); let done = 0, last = Date.now(), end = false, N = 0;
  const px = f => g.ev(f), press = async (x, y) => { if (g.touch) await P.touchscreen.tap(x, y); else await P.mouse.click(x, y); };
  const DO = {
    key: k => P.keyboard.press(k), hold: async (k, ms) => { await P.keyboard.down(k); await g.wait(ms); await P.keyboard.up(k); }, tap: press, go: (x, z, ms) => g.goTo(x, z, ms ?? 14000), face: (x, z) => g.face(x, z), look: (x, z) => g.lookAt(x, z),
    wait: ms => g.wait(ms), say: w => g.say(w), shot: n => jpg(`${String(++N).padStart(2, '0')}-${n}`), ghost: w => g.sayGhost(w), touch: id => g.touchWord(id), type: s => P.keyboard.type(s, { delay: 90 }),
    ev: async s => g.log('ev', await g.ev(s => { try { return JSON.parse(JSON.stringify(eval(s) ?? null)); } catch (e) { return String(e); } }, s)), until: async (s, ms) => { const t = Date.now(); while (Date.now() - t < ms) { if (await g.ev(s => !!eval(s), s)) return g.log('until', s, 'after', Date.now() - t); await g.wait(200); } g.log('NEVER', s, ms); },
    state: () => g.note('state'), quit: () => { end = true; },
    tapGhost: async w => { const at = await g.ev(w => { const I = window.__vlPlay.inward, v = I.ghostAt(w), c = window.__vlDebug.camera ?? window.__arcade.camera; if (!v || !c) return null; const p = v.clone().project(c); return [(p.x * .5 + .5) * innerWidth, (-p.y * .5 + .5) * innerHeight]; }, w); g.log('tap ghost', w, at); if (at) await press(...at); },
    tapThing: async id => { const at = await g.ev(id => { const S = window.__vlPlay.inward.srcs.find(x => x.s.id === id), c = window.__vlDebug.camera ?? window.__arcade.camera; if (!S || !c) return null; const v = S.at.clone(); v.y += S.top * .5; const p = v.project(c); return [(p.x * .5 + .5) * innerWidth, (-p.y * .5 + .5) * innerHeight]; }, id); g.log('tap thing', id, at); if (at) await press(...at); },
    sheet: async (n, k, gap, cols = 3) => { const s = []; for (let i = 0; i < k; i++) { s.push((await P.screenshot({ type: 'jpeg', quality: 80 })).toString('base64')); await g.wait(gap); }
      const u = await P.evaluate(async ([s, cols]) => { const im = await Promise.all(s.map(b => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = 'data:image/jpeg;base64,' + b; }))), w = Math.round(1900 / cols), h = Math.round(w * im[0].height / im[0].width), c = document.createElement('canvas'), x = c.getContext('2d'); c.width = w * cols; c.height = h * Math.ceil(im.length / cols); im.forEach((i, k) => x.drawImage(i, k % cols * w, Math.floor(k / cols) * h, w - 3, h - 3)); return c.toDataURL('image/jpeg', .84); }, [s, cols]); fs.writeFileSync(`${out}/${String(++N).padStart(2, '0')}-${n}.jpg`, Buffer.from(u.split(',')[1], 'base64')); },
  };
  g.log('READY');
  while (!end && Date.now() - t0 < max && Date.now() - last < idle) {
    const L = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').split('\n').filter(x => x.trim()) : [];
    if (done >= L.length) { await g.wait(300); continue; }
    const line = L[done++]; let m; try { m = JSON.parse(line); } catch { g.log('NOT A MOVE', line); continue; }
    try { await DO[m[0]](...m.slice(1)); if (!['wait', 'ev'].includes(m[0])) g.log('did', line); } catch (e) { g.log('FAILED', line, String(e).slice(0, 200)); } last = Date.now();
  }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); console.log('ST3 LIVE ENDED'); }
