// Say anything (task D1, `?dream=1`), played: opens Zip's say line the way a player does (Enter; a tap on his chest ring on
// a phone), types phrases into it, sends them, and checks what was made, what fell out of what he holds and what he said;
// the microphone path runs on a stub recogniser (the page's SpeechRecognition replaced before it loads: no audio, no
// network). Then the court keeps three made things, one to stand on, one that carries, one that sounds; and an unsaying.
// Last, the test area (lab=utter&dream=1): a phrase said at a place is judged there.
//   bash tools/build.sh && node tools/dreamtest.mjs --viewport 844x390 [--input touch] [--out /tmp/dream] [--only court,lab]
import { arg, harness } from './harness.mjs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
const h = await harness({ title: 'Say anything (dream=1)', outDefault: '/tmp/dream', tool: 'dreamtest', lane: 'flow' });
const { page } = h;
// the microphone: a stub recogniser that "hears" three red kites, interim then final
await page.addInitScript(() => {
  window.SpeechRecognition = class {
    start() { window.__vlMicStarts = (window.__vlMicStarts ?? 0) + 1; const say = (t, fin) => this.onresult?.({ results: [Object.assign([{ transcript: t }], { isFinal: fin })] });
      setTimeout(() => say('three red', false), 120); setTimeout(() => say('three red kites', true), 380); setTimeout(() => this.onend?.(), 480); }
    stop() { this.onend?.(); }
  };
});
const sim = s => page.evaluate(s => window.__arcade.simulate(s), s);
const D = (fn, arg) => page.evaluate(fn, arg);
const last = () => D(() => window.__vlDream.log.at(-1));
const things = () => D(() => window.__vlDream.things());
const pos = async () => (await D(() => window.__arcade.snapshot().position)).map(v => +v.toFixed(2));
/** wait (in game time) until the line can open: nothing else has the floor */
const ready = async (secs = 20) => h.until(() => D(() => window.__vlDream.canSay), secs);
/** open the line as this test's player would: Enter on a keyboard, a tap on his chest ring on a phone */
const openLine = async () => {
  await ready();
  if (h.INPUT === 'touch') {
    const p = await D(() => { const d = window.__vlDebug, z = window.__arcade.snapshot().position, v = new d.THREE.Vector3(z[0], z[1] + .85, z[2]).project(d.camera), r = d.renderer.domElement.getBoundingClientRect(); return [r.left + (v.x * .5 + .5) * r.width, r.top + (-v.y * .5 + .5) * r.height]; });
    await page.touchscreen.tap(p[0], p[1]);
  } else await page.keyboard.press('Enter');
  await page.waitForTimeout(250); await sim(.2);
  return D(() => window.__vlDream.isOpen);
};
/** type a phrase and send it; `shot`: a picture while it is typed, and after */
const sayIt = async (text, name, o = {}) => {
  const opened = await openLine();
  if (!opened) { h.check(`the say line opens for “${name}”`, false); return null; }
  if (text) await page.keyboard.type(text, { delay: 8 });
  await sim(.25); const marks = await D(() => window.__vlDream.marks);
  if (o.shotTyped) await h.shot(name + '-typed');
  await page.keyboard.press('Enter'); await sim(o.wait ?? 2.4);
  if (o.shot) await h.shot(name);
  const e = await last(); e.marks = marks; return e;
};
const notes = e => (e?.notes ?? []).join(' | ');

await h.segment('court', async () => {
  await h.open('&title=0&beat=meet&dream=1'); await sim(4);
  h.check('the dream is on and Zip can say something here', await D(() => !!window.__vlDream?.canSay), JSON.stringify(await D(() => ({ beat: window.__vlStory?.debug?.beat, card: window.__vlGuide?.cardOpen }))));
  const home = await pos();
  // typing: the game's keys do nothing while the line has them
  h.check('the line opens (Enter / a tap on the chest ring)', await openLine());
  h.check('the line is lettered in the air, not a form field in view', await D(() => { const i = document.querySelector('.say-input'); const cs = getComputedStyle(i); return document.activeElement === i && +cs.opacity === 0 && i.getBoundingClientRect().width <= 2 && !!document.querySelector('canvas.say-line'); }));
  await page.keyboard.type('wwwwddd e', { delay: 15 }); await sim(1);
  const moved = Math.hypot(...(await pos()).map((v, i) => v - home[i]));
  h.check('keys typed into the line are text, not moves or actions', moved < .05 && (await D(() => window.__vlDream.line.text)) === 'wwwwddd e', `moved ${moved.toFixed(2)} m; text “${await D(() => window.__vlDream.line.text)}”`);
  await page.keyboard.press('Escape'); await sim(.3);
  h.check('Escape lets the line go (and does not pause the game)', !(await D(() => window.__vlDream.isOpen)) && !(await D(() => !!document.querySelector('.is-paused'))));

  // 1. known words
  await h.pose(home[0], home[2], 0); await sim(.5);
  let e = await sayIt('two glowing blue towers', 'known', { shotTyped: true, shot: true });
  let T = (await things()).at(-1);
  h.check('known words: “two glowing blue towers” makes two blue towers that glow', e?.thing === 'tower' && e.count === 2 && e.colour && e.glow > 0 && T?.count === 2 && T.halo && T.emissive > 0, `${JSON.stringify(e && { thing: e.thing, count: e.count, colour: e.colour, glow: e.glow })} in world ${JSON.stringify(T)}`);
  // 2. a word he never read resolves to the nearest he knows, and he says so
  await h.pose(home[0], home[2], Math.PI / 2); await sim(.3);
  e = await sayIt('a castle', 'unknown', { shotTyped: true, wait: 1.2, shot: true });
  h.check('an unknown word resolves to the nearest he knows: “castle” → tower', e?.thing === 'tower' && e.words.some(w => w.word === 'castle' && w.read === 'resolved' && w.as === 'tower'), JSON.stringify(e?.words));
  h.check('…and he says so (“No “castle” in me. Nearest I know: “tower”.”)', /No “castle” in me\. Nearest I know: “tower”/.test(notes(e)), notes(e));
  h.check('…and the word was marked as never read while it was typed', e?.marks?.[1] === 'fresh', JSON.stringify(e?.marks));
  // 3. too long: the oldest word falls out of what he holds
  await h.pose(home[0], home[2], Math.PI); await sim(.3);
  e = await sayIt('tiny red wooden glass floating lantern', 'too-long', { shotTyped: true, wait: 1.2, shot: true });
  h.check('too long: he holds five words, and the oldest (“tiny”) falls out', JSON.stringify(e?.words.filter(w => w.fell).map(w => w.word)) === '["tiny"]' && e.thing === 'lantern' && e.floating && e.material === 'glass', JSON.stringify(e?.words));
  h.check('…it was struck through as it was typed, and he says it fell out', e?.marks?.[0] === 'fell' && /“tiny” fell out/.test(notes(e)), `${JSON.stringify(e?.marks)} ${notes(e)}`);
  // 4. nonsense
  const n0 = (await things()).length;
  e = await sayIt('blorf', 'nonsense', { wait: 1.4, shot: true });
  h.check('nonsense: “blorf” makes nothing, and he has never read anything like it', !e?.thing && e.words[0]?.read === 'nonsense' && /Never read it/.test(notes(e)) && (await things()).length === n0, notes(e));
  // 5. empty
  e = await sayIt('', 'empty', { wait: .6 });
  h.check('empty: nothing said, nothing made', e?.empty && !e.thing && /said nothing/.test(notes(e)) && (await things()).length === n0, notes(e));
  // 6. very long (the line takes 160 letters): only the last five words are read
  const long = 'once upon a time in a town that floated on the clouds there lived a courier who wanted more than anything else to see three yellow ducks';
  await h.pose(home[0], home[2], -Math.PI / 2); await sim(.3);
  e = await sayIt(long, 'very-long', { shotTyped: true, wait: 1.4 });
  const kept = e?.words.filter(w => !w.fell).map(w => w.word) ?? [];
  h.check('very long: the last five words are what he reads (“…three yellow ducks” makes three yellow ducks)', e?.thing === 'duck' && e.count === 3 && !!e.colour && kept.length === 5 && kept.at(-1) === 'duck', `${kept.join(' ')}; fell ${e?.words.filter(w => w.fell).length}`);
  // 7. a blocked word: shown as dots while typed, nothing made, nothing kept
  const n1 = (await things()).length;
  e = await sayIt('a fucking big bridge', 'blocked', { shotTyped: true, wait: 1.2 });
  h.check('a blocked word is never shown (dots while typed)', e?.marks?.[1] === 'hidden' && e.marks.filter(m => m === 'hidden').length === 1, JSON.stringify(e?.marks));
  h.check('…and the phrase makes nothing and keeps none of its words', e?.blocked && !e.thing && e.words.length === 0 && (await things()).length === n1 && /Not saying that one/.test(notes(e)), notes(e));
  // 8. the microphone (a stub recogniser): heard words come into the line, editable, and are sent like typed ones
  await h.pose(home[0], home[2], Math.PI / 4); await sim(.3);
  await openLine(); await sim(.2);
  const mic = await D(() => window.__vlDream.line.mic);
  h.check('the microphone mark shows where the page can listen', mic.r > 0, JSON.stringify(mic));
  const cr = await D(() => { const r = window.__vlDream.line.canvas.getBoundingClientRect(); return [r.left, r.top]; });
  if (h.INPUT === 'touch') await page.touchscreen.tap(cr[0] + mic.x, cr[1] + mic.y); else await page.mouse.click(cr[0] + mic.x, cr[1] + mic.y);
  await page.waitForTimeout(250); const interim = await D(() => window.__vlDream.line.text);
  await page.waitForTimeout(500); const heard = await D(() => window.__vlDream.line.text);
  await h.shot('mic-heard');
  h.check('heard words come into the line as they are heard', interim.startsWith('three red') && heard === 'three red kites' && (await D(() => window.__vlMicStarts)) === 1, `interim “${interim}”, then “${heard}”`);
  await page.keyboard.type(' big', { delay: 10 });
  h.check('…and stay editable before sending', (await D(() => window.__vlDream.line.text)) === 'three red kites big');
  await page.keyboard.press('Enter'); await sim(2.4); e = await last();
  h.check('…and are sent like typed words (three red kites, “big” too late)', e?.thing === 'kite' && e.count === 3 && e.late.includes('big'), JSON.stringify(e && { thing: e.thing, count: e.count, late: e.late }));
  await h.shot('three-things');
  // 9. what they do: one to stand on, one that carries, one that sounds
  await h.pose(home[0], home[2] + 1, 0); await sim(.3);
  e = await sayIt('big stone steps', 'steps', { wait: 2.6 });
  const st = (await things()).at(-1), sy0 = await D(() => window.__arcade.snapshot().standingY);
  const walk = await h.walkTo([st.at[0], st.at[1]], { near: .25 }); await sim(.6);
  const sy1 = await D(() => window.__arcade.snapshot().standingY);
  h.check('a thing to stand on: he rises onto the steps', e?.archetype === 'climb' && sy1 > sy0 + .3, `standing ${sy0.toFixed(2)} → ${sy1.toFixed(2)} (${JSON.stringify(walk)})`);
  await h.shot('standing-on');
  await h.pose(home[0], home[2] + 1, Math.PI); await sim(.6);
  e = await sayIt('a cloud', 'cloud', { wait: 2.6 });
  const cl = (await things()).at(-1), p0 = await pos();
  await h.walkTo([cl.at[0], cl.at[1]], { near: .3, until: () => D(() => window.__vlDream.riding) }); await sim(.4);
  const rode = await D(() => window.__vlDream.riding); await h.shot('carried'); await sim(5); const p1 = await pos();
  h.check('a thing that carries: he steps on the cloud and it carries him', e?.archetype === 'carry' && rode && Math.hypot(p1[0] - p0[0], p1[2] - p0[2]) > 1.5, `rode ${rode}; ${JSON.stringify(p0)} → ${JSON.stringify(p1)}`);
  await h.pose(home[0] - 1, home[2], Math.PI / 2); await sim(.4);
  e = await sayIt('a big drum', 'drum', { wait: 3 });
  h.check('a thing that sounds: the drum rings as it is made', e?.archetype === 'sound' && (await things()).at(-1)?.rung, JSON.stringify((await things()).at(-1)));
  // 10. unsaying, and the limit
  const before = (await things()).length;
  e = await sayIt('unsay', 'unsay', { wait: .5, shot: true });
  await sim(2); const after = (await things()).length;
  h.check('“unsay” frays the newest thing away', after === before - 1 && /Unsaid/.test(notes(e)), `${before} → ${after}: ${notes(e)}`);
  for (let i = 0; (await things()).length < (await D(() => window.__vlDream.limit)) && i < 8; i++) { await h.pose(home[0] + (i % 3), home[2] - 2 - i * .3, i); await sayIt('apple', 'fill-' + i, { wait: 1 }); }
  const full = (await things()).length;
  e = await sayIt('a red ball', 'over-limit', { wait: 2.2 });
  h.check('at the limit, the oldest frays away for a new thing (and he says so)', /oldest one frays away/.test(notes(e)) && (await things()).length <= full, `${full} things; ${notes(e)}`);
  h.check('the limit is shown in the world: seeds of light round his chest ring', (await D(() => window.__vlDream.seedsLit)) >= 0 && await D(() => window.__vlDream.root.children.some(c => c.name === 'dream-seed' && c.visible)));
  await h.shot('court-end');
});

await h.segment('descriptions', async () => {
  const built = rel => import(pathToFileURL(resolve(arg('root', 'out'), 'src', rel)).href);
  const { readFree } = await built('kit/utter.js');
  const { DREAM_WORDS: spec } = await built('worlds/first-words-dream-words.js');
  const read = (phrase, site) => readFree(spec, phrase, { known: new Set(spec.dream.known), site });
  for (const [before, after] of [
    ['a glowing kite', 'a kite that glows'], ['a floating lantern', 'a lantern that floats'],
    ['a rope bridge', 'a bridge of rope'], ['a wooden bridge', 'a bridge made of wood'],
    ['a flower bridge', 'a bridge of flowers'], ['a glowing flower bridge', 'a flower bridge that glows'],
    ['a red flower bridge', 'a bridge of red flowers'], ['a flying kite', 'a kite which flies'],
    ['a bell', 'a bell that rings'], ['a kite', 'a kite that carries me'],
  ]) {
    const a = read(before), b = read(after);
    h.check(before + ' = ' + after, a.thing && a.sig === b.sig && !b.late.length &&
      b.words.every(w => !w.fell && ['known', 'filler'].includes(w.read)), JSON.stringify([a.sig, b.sig]));
  }
  h.check('a verb cannot give a ladder a ride', read('a ladder that carries me').archetype === 'climb');
  h.check('a material alone still makes a flower', read('flowers').thing === 'flower');
  h.check('forgotten words cannot decorate the bridge', read('flower red long glowing floating bridge').material === null);
  h.check('a site still reads in order', read('bridge of rope', spec.sites[0]).late.includes('rope'));

  await h.open('&title=0&beat=meet&dream=1'); await sim(4);
  const bridge = await sayIt('a bridge of flowers', 'flower-bridge', { wait: 2.6, shot: true });
  const span = (await things()).at(-1);
  h.check('the flowers grow on one bridge mesh', bridge?.material === 'flower' &&
    span?.thing === 'bridge' && span.meshes === 1 && span.compiled && !span.standingOn &&
    await D(() => !!window.__vlDream.root.getObjectByName('flower-bridge')), JSON.stringify(span));
  await sayIt('unsay flower bridge', 'remove-flowers', { wait: 2 });
  h.check('unsaying the bridge takes the blossoms with it', !(await things()).length &&
    await D(() => !window.__vlDream.root.getObjectByName('flower-bridge')));
  const kite = await sayIt('a kite that carries me', 'kite-verb');
  h.check('the kite understands its own ability', kite?.archetype === 'carry' && kite.marks[3] === null &&
    !notes(kite).includes('Never read'), JSON.stringify(kite?.notes));
});

await h.segment('lab', async () => {
  await h.open('&lab=utter&dream=1'); await sim(5);
  const e = await sayIt('a long rope bridge', 'lab-gap', { wait: 1.5, shot: true });
  h.check('at a place that asks for something, the place judges the phrase (the first gap: a long rope bridge works)', e?.site === 'first-gap' && e.works, JSON.stringify(e && { site: e.site, thing: e.thing, reason: e.reason }));
  await h.until(() => D(() => window.__vlUtterLab.sites[0].solved), 15);
  h.check('…and the gap is crossed in the world', await D(() => window.__vlUtterLab.sites[0].solved));
  // the three newer kinds, at the places that ask for them (a test shortcut: the wide gap and the doorway marked done)
  await D(() => { const s = window.__vlUtterLab.sites; s[1].solved = s[2].solved = true; s[0].crossed = s[1].crossed = true; });
  const at = async i => { const f = await D(i => { const s = window.__vlUtterLab.sites[i]; return [s.from.x, s.from.z, Math.atan2(-(s.at.x - s.from.x), -(s.at.z - s.from.z))]; }, i); await h.pose(f[0], f[1], f[2]); await sim(1); };
  const site = async (i, text, name) => { await at(i); const e = await sayIt(text, name, { wait: 1.8, shot: true }); await h.until(() => D(() => !window.__vlUtterLab.busy && !window.__vlDream.riding), 25); return e; };
  let e2 = await site(3, 'a cart', 'lab-cart');
  h.check('a rolling thing over open sky falls (the far gap: “a cart” → falls)', e2?.site === 'far-gap' && e2.reason === 'falls', JSON.stringify(e2 && { site: e2.site, reason: e2.reason }));
  e2 = await site(3, 'a big cloud', 'lab-cloud');
  await h.until(() => D(() => window.__vlUtterLab.sites[3].solved), 15); const p4 = await pos(), P4 = await D(() => window.__vlUtterLab.sites[4].from);
  h.check('…a cloud carries him across to the far platform', e2?.reason === 'works' && Math.hypot(p4[0] - P4.x, p4[2] - P4.z) < 3.5, `${e2?.reason}; Zip at ${JSON.stringify(p4)}`);
  e2 = await site(4, 'tiny steps', 'lab-tiny-steps');
  h.check('a thing to climb that is too low fails as too low (“tiny steps”)', e2?.site === 'high-ledge' && e2.reason === 'too-low', JSON.stringify(e2 && { site: e2.site, reason: e2.reason }));
  e2 = await site(4, 'a tower', 'lab-tower');
  await h.until(() => D(() => window.__vlUtterLab.sites[4].solved), 15);
  h.check('…a tower reaches the ledge, and its word comes down to him', e2?.reason === 'works' && await D(() => window.__vlUtterLab.echo.carried.includes('sky')), e2?.reason);
  e2 = await site(5, 'a whistle', 'lab-whistle');
  h.check('a sound too quiet fails as too quiet (“a whistle”: the bird sleeps on)', e2?.site === 'sleeper' && e2.reason === 'too-quiet', JSON.stringify(e2 && { site: e2.site, reason: e2.reason }));
  e2 = await site(5, 'a huge gong', 'lab-gong');
  await h.until(() => D(() => window.__vlUtterLab.sites[5].solved), 10);
  h.check('…“a huge gong” wakes it (a word he has not read yet: the nearest he knows, a drum, stands in, and huge is loud enough)', e2?.reason === 'works' && e2.words.some(w => w.word === 'gong' && w.as === 'drum') && await D(() => window.__vlUtterLab.sites[5].solved), `${e2?.reason} ${JSON.stringify(e2?.words)}`);
});
// No puzzle site or solution list. Exercise the actual floor and the landing event.
await h.segment('crossing', async () => {
  const start = async () => {
    await h.open('&lab=crossing&dream=1&hud=world');
    await sim(1);
  };
  const walk = async (sec, dir = -1) => {
    if (h.INPUT === 'touch') return h.stick([0, dir], sec);
    const key = dir === -1 ? 'w' : 's';
    await page.keyboard.down(key);
    try { await sim(sec); } finally { await page.keyboard.up(key); }
  };
  const visited = () => D(() => window.__vlCrossing.visited);
  const middle = () => D(() => window.__arcade.walkable(60, -45.4));
  await start();
  await walk(1);
  h.check('the unbridged edge stops Zip', !(await middle()) && (await pos())[2] > -44 && !(await visited()), JSON.stringify(await pos()));
  const e = await sayIt('a bridge made of red flowers that glows', 'vine', { shot: true });
  h.check('the whole description shapes the deck', e?.material === 'flower' && e?.colour && e?.glow && !e.words.some(w => w.fell), JSON.stringify(e?.said));
  h.check('the deck has edges', await middle() && !(await D(() => window.__arcade.walkable(61.6,-45.4))));
  await walk(.5);
  const on = await pos();
  h.check('Zip can stand above the drop', on[2] < -44.3 && on[2] > -46.8 && !(await visited()), JSON.stringify(on));
  await sayIt('unsay bridge', 'underfoot');
  h.check('the bridge cannot dissolve under his feet', await middle());
  await walk(1.4);
  h.check('walking onto the far garden rings the bell', await visited(), JSON.stringify(await pos()));
  await sayIt('unsay bridge', 'removed');
  h.check('erasure on land removes the floor', !(await middle()));
  await start();
  await sayIt('a plank', 'short');
  await walk(1.1);
  h.check('a short plank stops in midair', !(await visited()) && (await pos())[2] < -44 && (await pos())[2] > -46.4, JSON.stringify(await pos()));
  await sayIt('a plank', 'extension');
  await walk(1.25);
  h.check('another plank can extend the first', await visited(), JSON.stringify(await pos()));
  await start();
  await sayIt('a cloud that carries me', 'cloud');
  await walk(.24);
  await sim(.65);
  h.check('flight over the gap does not count as landing', await D(() => window.__vlDream.riding) && !(await visited()), JSON.stringify(await pos()));
  await sim(5);
  h.check('the cloud lands on solid ground without a deck', await visited() && !(await middle()) && (await pos())[2] < -47, JSON.stringify(await pos()));
});
// (task PF1) the limits on the crossing (`limits=1`, `challenge=tokens|memory|wild`): beads, the ribbon, the ghosts.
// Without the switch nothing of them exists (the crossing segment above is the same as before).
await h.segment('limits', async () => {
  const start = async (q = '') => { await h.open('&lab=crossing&dream=1&hud=world' + q); await sim(1); };
  const walk = async (sec, dir = -1) => {
    if (h.INPUT === 'touch') return h.stick([0, dir], sec);
    const key = dir === -1 ? 'w' : 's';
    await page.keyboard.down(key);
    try { await sim(sec); } finally { await page.keyboard.up(key); }
  };
  const lim = () => D(() => { const l = window.__vlLimits; return l && { left: l.left, spent: l.spent, ended: l.ended, ribbon: l.ribbon, doomed: l.doomed, wild: l.wild, ghosts: l.ghosts, log: l.log }; });
  const said = async () => (await lim()).log.filter(e => e.e === 'said').at(-1);
  const events = async kind => (await lim()).log.filter(e => e.e === kind);
  const visited = () => D(() => window.__vlCrossing.visited);
  const onLand = () => D(() => { const p = window.__arcade.snapshot().position; return Math.hypot(p[0] - 60, p[2] + 40) < 3.9 || Math.hypot(p[0] - 60, p[2] + 52.1) < 5.2; });

  await start();
  h.check('without the switch there are no beads, no ribbon, no ghosts', await D(() => !window.__vlLimits && !window.__vlDream.limits));

  // the toy: generous; ghosts of what comes next when the line opens
  await start('&limits=1');
  let L = await lim();
  h.check('the switch: a generous ring of beads (the toy)', L?.left === 40 && L.ribbon.length === 0, JSON.stringify(L && { left: L.left }));
  await openLine(); await sim(.3); L = await lim();
  const gs = L.ghosts.map(g => g.say);
  h.check('the line opens on ghosts of the likeliest things at the gap (a bridge brightest; a plank, flowers by the tree)', gs[0] === 'a bridge' && gs.includes('a plank') && gs.length >= 3 && L.ghosts[0].p > L.ghosts.at(-1).p, JSON.stringify(L.ghosts));
  await page.keyboard.press('Escape'); await sim(.3);
  h.check('…and they go when the line is let go', (await lim()).ghosts.length === 0);
  let e = await sayIt('a bridge', 'limits-ghost', { shot: true }); let s = await said();
  h.check('a ghost said costs its plain beads (“a bridge”: a·bri·dge, three) and lands on the ribbon', s?.ghost === 'a bridge' && s.factor === 1 && s.spent === 3 && (await lim()).left === 37 && (await lim()).ribbon.length === 3 && e?.thing === 'bridge', JSON.stringify(s));
  await h.pose(58.6, -41.5, Math.PI / 2); await sim(.5);
  e = await sayIt('a red duck', 'limits-no-ghost', { wait: 2 }); s = await said();
  h.check('a thing with no ghost costs double (“a red duck”: three pieces, six beads)', s?.ghost === null && s.factor === 2 && s.spent === 6 && e?.thing === 'duck', JSON.stringify(s));

  // twelve beads: the line is cut where the beads run out, and half a bridge still stands
  await start('&limits=1&challenge=tokens');
  h.check('the tokens challenge: twelve beads', (await lim()).left === 12);
  e = await sayIt('please make me a glowing golden wooden bridge', 'limits-cut', { shotTyped: true, shot: true, wait: 2.6 }); s = await said();
  h.check('a line too long for the beads is cut mid-word, and the words past the beads were struck as typed', s?.clipped === 'bridge' && s.spent === 12 && (await lim()).left === 0 && e?.marks?.at(-1) === 'fell', JSON.stringify({ s, marks: e?.marks }));
  const half = (await things()).at(-1);
  h.check('…and what was said still makes something: half a bridge', half?.thing === 'bridge' && s.partial === .5 && half.size[2] < 2.4 && half.size[2] > 1.4, JSON.stringify(half));
  await walk(1.6);
  const p = await pos();
  h.check('…Zip can walk to its end, over the drop, and no further', p[2] < -44.5 && p[2] > -46.6 && !(await visited()), JSON.stringify(p));
  const n0 = (await things()).length;
  await sayIt('a plank', 'limits-empty', { wait: 1 });
  h.check('with no beads left nothing is said (no thing, no spend)', (await events('empty')).length === 1 && (await things()).length === n0 && (await lim()).spent === 12);
  await sim(30);
  h.check('the far bell rings on its beat and refills the ring', (await events('refill')).length >= 1 && (await lim()).left === 12, JSON.stringify((await lim()).left));
  await sayIt('a plank', 'limits-extend', { wait: 2.4 });
  await walk(2.2);
  L = await lim(); const end = L.log.find(x => x.e === 'end');
  h.check('reaching the bell garden ends the challenge with the beads used (12 + 2)', (await visited()) && L.ended && end?.beads === 14, JSON.stringify(end));
  await sim(1.6); await h.shot('limits-tokens-end');

  // a ribbon that holds two things: the oldest thread snaps; the piece underfoot warns first
  await start('&limits=1&challenge=memory');
  await sayIt('a plank', 'limits-m1', { wait: 2.4 }); await sayIt('a plank', 'limits-m2', { wait: 2.4 });
  h.check('the memory challenge: a ribbon of four beads holds two planks', JSON.stringify((await lim()).ribbon) === '["plank","plank","plank","plank"]' && (await things()).length === 2);
  await sayIt('a plank', 'limits-m3', { wait: 1.6 });
  h.check('a third pushes the first off the end: its thread snaps and it crumbles (Zip on land: no warning)', (await events('snap')).length === 1 && !(await events('warn')).length && (await things()).length === 2, JSON.stringify((await lim()).log.slice(-3)));
  await walk(1.2);
  h.check('Zip stands on the planks over the drop', !(await onLand()) && await D(() => { const p = window.__arcade.snapshot().position; return window.__vlDream.supports(p[0], p[2]); }), JSON.stringify(await pos()));
  await sayIt('a red flower', 'limits-m4', { wait: .7 });
  L = await lim(); const n1 = (await things()).length;
  h.check('pushing the planks under his feet off the ribbon: they turn pale and tremble first (a warning), still there', L.doomed >= 1 && (await events('warn')).length >= 1 && n1 >= 2, JSON.stringify(L.log.slice(-3)));
  await h.shot('limits-warning');
  await sim(2.1); await h.shot('limits-crumble'); await sim(3.5);
  { const w = (await events('warn'))[0], firstSnap = (await events('snap')).find(x => x.t > w.t);
    h.check('…for about two seconds', firstSnap && firstSnap.t - w.t >= 1.8 && firstSnap.t - w.t < 2.6, JSON.stringify({ warn: w?.t, snap: firstSnap?.t })); }
  const after = await pos();
  h.check('…then they crumble, and a gust carries him back to the bank he came from (never across)', (await events('snap')).length >= 2 && (await events('rescued')).length === 1 && (await onLand()) && after[2] > -44.5 && !(await visited()), JSON.stringify({ after, log: (await lim()).log.slice(-4) }));

  // the wild setting: many flickering ghosts; shouting makes it wilder; results bigger and less exact
  await start('&limits=1&challenge=wild');
  await openLine(); await sim(.3); L = await lim();
  h.check('the wild setting: more ghosts than calm', L.ghosts.length >= 4 && L.wild >= .7, JSON.stringify(L.ghosts.map(g => g.say)));
  await page.keyboard.type('A BRIDGE!!!', { delay: 10 }); await sim(.3);
  h.check('capitals and exclamation marks raise it', (await lim()).wild >= .95, String((await lim()).wild));
  await page.keyboard.press('Enter'); await sim(2.4); s = await said();
  h.check('the result is less exact than asked (another size, and the colour or the thing may change)', s?.wild >= .95 && s.thing && (s.size !== 4 || s.thing !== 'bridge'), JSON.stringify(s));
  for (let i = 0; i < 5 && !(await visited()); i++) {
    await walk(2.4);
    if (await visited()) break;
    if (await D(() => window.__vlDream.riding)) { await sim(6); continue; }
    await sayIt('A BRIDGE!', 'limits-wild-' + i, { wait: 2.4 });
  }
  await sim(2);
  L = await lim();
  h.check('the wild crossing can still be made, and ends loud with its count', (await visited()) && L.ended && L.log.some(x => x.e === 'end' && x.beads === L.spent), JSON.stringify(L.log.filter(x => x.e === 'said' || x.e === 'end')));
  await h.shot('limits-wild-end');
});
await h.finish();
