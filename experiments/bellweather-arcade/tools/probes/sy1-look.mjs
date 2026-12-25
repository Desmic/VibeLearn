// Task SY1: talks to him as a newcomer would and reads back what stands there, in what colour, what he said. With --stills each step is pictured.
//   VL_CHIP=intel node tools/probes/sy1-look.mjs --root <build>/out --out <dir> --logic          what happens, no pictures
//   VL_LOOK=1 node tools/probes/sy1-look.mjs --root <build>/out --out <dir> --size 1920x1080 --stills [--only elephant,kite]
// Muted; never a number for speed from it.
import { openGame, takeLock } from './lib/player.mjs';
const arg = (k, d) => { const i = process.argv.indexOf('--' + k); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith('--') ? process.argv[i + 1] : d; };
const stills = process.argv.includes('--stills'), only = arg('only', '').split(',').filter(Boolean);
const back = await takeLock('sy1'); let g, bad = 0;
// two openings: about 85 s in, the Warden comes and ends all talk, so the sky, the grave word and the sad line have a morning of their own
const SECOND = ['rain', 'night', 'wind', 'grave', 'sad'];
const now = () => g.ev(() => { const P = window.__vlPlay, H = window.__vlHudWorld?.air, last = P.talk.log.at(-1)?.as; return { things: P.things.map(t => `${t.word}${t.members > 1 ? ' x' + t.members : ''}`), read: last ? `${last.do}: ${last.why}` : null, sky: P.talk.weather.on, k: +P.talk.weather.k.toFixed(2), bow: +P.talk.weather.bow.toFixed(2), company: P.talk.company, home: P.talk.busy, air: (H?.drawn ?? []).filter(d => d.alpha > .1).map(d => H.textOf(d.key)) }; });
const tell = async (label, want) => { const s = await now(), ok = !want || want(s); if (!ok) bad++; g.log(ok ? (want ? 'YES ' : '    ') : 'NO  ', label, s); return s; };
const pic = n => stills ? g.still(n) : null, has = (...w) => s => w.every(x => s.things.some(t => t === x || t.startsWith(x + ' x'))), clear = () => g.ev(() => { window.__vlPlay.talk.hear('remove everything'); });
const says = part => s => s.air.some(t => t?.includes?.(part));
const step = {
  elephant: async () => { await g.say('elephant'); await g.wait(2600); await tell('an elephant', has('elephant')); await pic('elephant-stands'); const [x, , z] = await g.at(); const w = g.goTo(x - 2.5, z - 1.2, 5000); await g.wait(900); await pic('elephant-walks'); await g.wait(500); await pic('elephant-walks2'); await w; },
  two: async () => { await g.say('otter'); await g.wait(3200); await tell('two that follow', has('elephant', 'otter')); await pic('two-followers'); const p = await g.ev(() => window.__vlPlay.world.bodies.filter(b => b.mode === 'follow').map(b => [...b.obj.position.toArray().map(v => +v.toFixed(2)), +b.radius.toFixed(2)])); g.log('followers stand at', p); await clear(); await g.wait(2200); },
  food: async () => { await g.say('ice cream'); await g.wait(3300); await tell('a food', has('ice cream')); await pic('food'); await g.wait(5200); },
  still: async () => { await g.say('church'); await g.wait(2600); await tell('a word that only stands', has('church')); await pic('still'); await clear(); await g.wait(2000); },
  grave: async () => { await clear(); await g.say('funeral'); await g.wait(2600); await tell('a grave word, and he does not turn to the lens', s => has('funeral')(s) && !s.company); await pic('grave'); await clear(); await g.wait(2000); },
  name: async () => { await g.say('my name is Zorvath'); await g.wait(2600); await tell('a name', has('Zorvath')); await pic('name'); await clear(); await g.wait(2000); },
  kite: async () => { await g.say('kite'); await g.wait(4200); await pic('kite'); await g.say('make it red'); await g.wait(1400); await tell('make it red', s => s.read?.startsWith('change')); await pic('kite-red'); await g.say('more'); await g.wait(2800); await tell('more', has('kite x4')); await pic('kite-more');
    await g.say('undo'); await g.wait(500); await tell('undo', s => s.read?.startsWith('undo')); await pic('undo-letters'); await g.wait(1700); await tell('gone', s => !s.things.length); },
  hello: async () => { await g.say('hello'); await g.wait(1100); await tell('hello is answered', s => s.read?.startsWith('answer')); await pic('hello'); },
  boat: async () => { await g.say('a cat on a boat'); await g.wait(3600); await tell('a cat on a boat', has('cat', 'boat')); await pic('cat-boat'); g.log('cat, boat at', await g.ev(() => window.__vlPlay.things.map(t => [t.word, t.at]))); await clear(); await g.wait(2200); },
  flower: async () => { await g.say('two red cats and a dog'); await g.wait(3400); await tell('two red cats and a dog', has('cat x2', 'dog')); await pic('cats-dog'); await clear(); await g.wait(2200); await g.say('flower'); await g.wait(3200); await tell('a flower', s => s.things.length === 1); await pic('flower'); },
  puzzled: async () => { await clear(); await g.wait(1200); await g.say('blorptang'); await g.wait(2600); await tell('a made-up word', has('blorptang')); await pic('puzzled'); await clear(); await g.wait(1600); },
  rain: async () => { await g.say('rain'); await g.wait(5200); await tell('rain', s => s.sky === 'rain'); await pic('rain'); await g.say('stop the rain'); await g.wait(5200); await tell('the bow', s => s.bow > .1); await pic('bow'); await g.wait(11000); await tell('gone', s => !s.sky && s.k === 0 && s.bow === 0); await pic('after-rain'); },
  night: async () => { await g.say('night'); await g.wait(6500); await tell('night', s => s.sky === 'night' && s.k > .9); await pic('night'); await g.say('morning'); await g.wait(7500); await tell('day again', s => !s.sky && s.k === 0); await pic('after-night'); },
  wind: async () => { await g.say('wind'); await g.wait(3000); await tell('wind', s => s.sky === 'wind'); await pic('wind'); await g.wait(11500); await tell('it went by itself', s => !s.sky && s.k === 0); await g.say('cat'); await g.wait(2500); await g.say('music'); await g.wait(4000); await tell('music', s => s.sky === 'music'); await pic('music'); },
  sad: async () => { await g.say('i am sad'); await g.wait(1300); await tell('a look and no words', s => s.read?.startsWith('company') && s.company); await pic('company'); },
};
try {
  for (const second of [false, true]) { const list = Object.entries(step).filter(([n]) => SECOND.includes(n) === second && (!only.length || only.includes(n))); if (!list.length) continue;
  g = await openGame({ root: arg('root'), out: arg('out') + (second ? '-b' : ''), size: arg('size', '844x390'), query: { film: 0, music: 0, voices: 0 }, stills });
  await g.until('the play', () => !!window.__vlPlay?.talk, 120000); await g.wait(1500);
  for (const [n, f] of list) { g.log('--', n); try { await f(); } catch (e) { bad++; g.log('STEP FAILED', n, String(e).slice(0, 300)); if (/closed/.test(String(e))) break; } }
  if (!second && list.length && (!only.length || only.some(n => SECOND.includes(n)))) { await g.close(); g = null; continue; }
  g.log(bad ? `${bad} NOT as wanted` : 'all as wanted'); }
} catch (e) { console.error(e); process.exitCode = 1; } finally { await g?.close().catch(e => console.error(e)); back(); }
