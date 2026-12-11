// Reading and confirmation taps, per beat (task U, 28 Nov): what a run puts on screen that the player must read before
// play goes on, and the taps that only say "OK". Injected into the page (page.addInitScript(readingRecorder)) before
// the game loads; tools/speedrun.mjs --reading turns it on and writes reading.json. Game-agnostic: it watches the
// shared guide (cards, the stars banner, passing lines) and any puzzle console (an element whose class ends in
// "-console"), and asks the story only for its beat.
//   words: words on a blocking surface (a card or bubble that stops play, the stars banner, a console's own text),
//          each paragraph counted once (a count that ticks, "3 of 6", is the same paragraph)
//   confirm: taps that only confirm or dismiss (a card with one button or none, a "read on" line, the stars banner,
//          a console button that sends no rules action); choices (2+ buttons), world actions and puzzle moves are apart;
//   skip:  taps on a line or banner that carries on by itself (optional: the test player taps them, a player needn't)
//   readSecs: seconds a reader at 210 words a minute spends on screens that offer nothing but reading (no choice, no
//          move), at least 0.8 s a screen; modelled, so a fast test player and a slow one give the same number
//   passing: words said in passing that never stop play (barks, thoughts, toasts): reported so a line moved off a card
//          is still seen
export function readingRecorder() {
  const R = window.__vlReading = { beats: {}, log: [] };
  // (a tool that reloads the page takes what was recorded before each load: tools/harness.mjs --reading)
  window.__vlReadingTake = () => { const out = JSON.parse(JSON.stringify(R)); R.beats = {}; R.log = []; R.atOnce = {}; return out; };
  const WPS = 3.5, MIN = .8;
  const beat = () => { try { return window.__vlStory?.debug?.beat ?? 'none'; } catch { return 'none'; } };
  const clock = () => { try { return +(window.__arcade?.snapshot?.().elapsed ?? 0).toFixed(1); } catch { return 0; } };
  const words = t => String(t ?? '').replace(/<[^>]+>/g, ' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  const B = () => (R.beats[beat()] ??= { words: 0, confirm: 0, skip: 0, choice: 0, world: 0, move: 0, readSecs: 0, passing: 0, screens: 0 });
  const add = (kind, text, extra = {}) => {
    const n = words(text), b = B();
    if (kind === 'passing') b.passing += n;
    else { b.words += n; b.screens++; if (extra.readOnly) b.readSecs += Math.max(MIN, n / WPS); }
    R.log.push({ t: clock(), beat: beat(), kind, n, readOnly: !!extra.readOnly, text: String(text).replace(/<[^>]+>/g, '').slice(0, 140), ...extra.more });
  };
  const wrap = () => {
    const g = window.__vlGuide; if (!g || g.__reading) return !!g; g.__reading = true;
    const say = g.say.bind(g), stars = g.stars.bind(g), bark = g.bark.bind(g), think = g.think.bind(g), toast = g.toast.bind(g);
    g.say = (text, choices = [], opts = {}) => { const real = choices.length >= 2; add('card', text, { readOnly: !real, more: { buttons: choices.map(c => c.label), speaker: opts?.speaker ?? '' } }); return say(text, choices, opts); };
    g.stars = (title, rows, then, opts = {}) => { add('stars', [title, ...rows.map(r => r[1]), opts?.note ?? ''].join(' '), { readOnly: !opts?.again }); return stars(title, rows, then, opts); };
    g.bark = (who, text, ...a) => { add('passing', text, { more: { who } }); return bark(who, text, ...a); };
    g.think = (text, ...a) => { for (const x of [text].flat()) add('passing', x); return think(text, ...a); };
    g.toast = (text, ...a) => { add('passing', text); return toast(text, ...a); };
    return true;
  };
  const vis = e => !!e && !e.hidden && e.offsetParent !== null;
  const consoles = () => [...document.querySelectorAll('[class$="-console"], [class*="-console "]')].filter(vis);
  // a console screen: its paragraphs, each counted the first time it shows (digits ignored), per console visit
  const seen = new WeakMap();
  const scan = () => {
    for (const el of consoles()) {
      let s = seen.get(el); if (!s || !s.open) { s = { open: true, keys: new Set() }; seen.set(el, s); }
      const ps = [...el.querySelectorAll('p')].filter(p => vis(p) && !p.closest('button'));
      const fresh = ps.map(p => p.textContent.trim()).filter(t => t && !s.keys.has(t.replace(/\d+/g, '#')));
      if (!fresh.length) continue;
      for (const t of fresh) s.keys.add(t.replace(/\d+/g, '#'));
      const btn = [...el.querySelectorAll('button')].filter(b => vis(b) && !b.disabled);
      const readOnly = !el.querySelector('[data-gap]') && btn.length <= 1 && btn.every(b => !b.dataset.action && b.classList.contains('primary'));
      add('console', fresh.join(' '), { readOnly, more: { buttons: btn.map(b => b.textContent.trim()).slice(0, 4) } });
    }
    for (const [el, s] of [...document.querySelectorAll('[class$="-console"], [class*="-console "]')].map(e => [e, seen.get(e)])) if (s && !vis(el)) s.open = false;
  };
  // taps: classified by what was on screen where the finger lifted
  const tap = e => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const t = e.target instanceof Element ? e.target : null, b = B(), g = window.__vlGuide;
    const card = document.querySelector('.story-card:not([hidden])');
    let kind = null;
    if (g?.cardOpen && card) {
      const btns = [...card.querySelectorAll('.story-choices button')];
      // a banner or line that carries on by itself: a tap on it is an optional skip, not a confirmation
      if (card.classList.contains('timed')) kind = 'skip';
      else if (card.classList.contains('ribbon')) kind = t?.closest('.story-card') ? 'confirm' : null;
      else if (btns.length <= 1) kind = (t?.closest('.story-card') || card.querySelector('.advance')) ? 'confirm' : null;
      else kind = t?.closest('.story-choices button') ? 'choice' : null;
    } else if (t?.closest('[class$="-console"], [class*="-console "]')) {
      const bt = t.closest('button');
      // (a step that goes on by itself, kit/go-on.ts: its button is an optional skip)
      if (bt) kind = bt.classList.contains('go-on') ? 'skip' : bt.dataset.action || !bt.classList.contains('primary') ? 'move' : 'confirm';
    } else if (t?.closest('.context-act, .target-brackets')) kind = 'world';
    if (!kind) return;
    b[kind]++; R.log.push({ t: clock(), beat: beat(), kind: 'tap-' + kind, label: (t?.closest('button')?.textContent ?? '').trim().slice(0, 40) });
  };
  window.addEventListener('pointerup', tap, true);
  // on screen at once (a blind critic, 29 Nov: "speech bubbles, thoughts, the quest pill and tutorial chips all on screen
  // at once"): twice a second, every piece of writing showing over the world (bubbles, thoughts, labels, prompts, the
  // goal, hints, toasts, the button, a console's sentences); per beat its mean count and words, and the most at once
  // (task P1-V2: and a sign shown close up)
  const TEXT = '.speech, .story-card, .thought, .world-label, .tap-prompt, .goal-line, .control-hint, .toast, .context-act, .engine-prompt, .sign-inset, [class$="-console"] p, [class*="-console "] p';
  const shown = e => { if (e.hidden || e.offsetParent === null && getComputedStyle(e).position !== 'fixed') return false; const c = getComputedStyle(e); return c.visibility !== 'hidden' && +c.opacity > .05 && c.display !== 'none' && (e.textContent ?? '').trim().length > 0; };
  setInterval(() => {
    if (!window.__vlStory || document.hidden) return;
    const els = [...document.querySelectorAll(TEXT)].filter(e => shown(e) && !e.parentElement?.closest('.story-card, .speech, .thought'));
    const n = els.length, w = els.reduce((k, e) => k + words(e.textContent), 0), o = (R.atOnce ??= {})[beat()] ??= { samples: 0, items: 0, words: 0, max: 0, crowded: 0 };
    o.samples++; o.items += n; o.words += w; o.max = Math.max(o.max, n); if (n >= 4) o.crowded++;
  }, 500);
  // (an init script runs before the page has a document element: watch once there is one)
  let watching = false;
  const boot = setInterval(() => {
    if (!watching && document.documentElement) { watching = true; new MutationObserver(scan).observe(document.documentElement, { subtree: true, childList: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'class'] }); }
    if (watching && wrap()) clearInterval(boot);
  }, 50);
}

/** add one page's record into a run's (beats summed field by field, logs joined) */
export function readingMerge(acc, rec) {
  if (!rec) return acc;
  for (const [b, v] of Object.entries(rec.beats ?? {})) { const o = (acc.beats[b] ??= {}); for (const f in v) o[f] = (o[f] ?? 0) + v[f]; }
  for (const [b, v] of Object.entries(rec.atOnce ?? {})) { const o = ((acc.atOnce ??= {})[b] ??= { samples: 0, items: 0, words: 0, max: 0, crowded: 0 }); o.samples += v.samples; o.items += v.items; o.words += v.words; o.crowded += v.crowded; o.max = Math.max(o.max, v.max); }
  acc.log.push(...(rec.log ?? [])); return acc;
}

/** sum a run's beats into the groups asked for ({ group: [beat, …] }); beats not named go to "other" */
export function readingTable(rec, groups) {
  const out = {}, of = b => Object.entries(groups).find(([, bs]) => bs.includes(b))?.[0] ?? 'other';
  for (const [b, v] of Object.entries(rec.beats)) { const k = of(b), o = (out[k] ??= { words: 0, confirm: 0, skip: 0, choice: 0, world: 0, move: 0, readSecs: 0, passing: 0, screens: 0 }); for (const f in v) o[f] += v[f]; }
  for (const v of Object.values(out)) v.readSecs = +v.readSecs.toFixed(1);
  // on screen at once: mean pieces and words over the group's samples, the most at once, the share of samples with 4+
  for (const [b, v] of Object.entries(rec.atOnce ?? {})) { const o = (out[of(b)] ??= { words: 0, confirm: 0, skip: 0, choice: 0, world: 0, move: 0, readSecs: 0, passing: 0, screens: 0 }); const a = (o._once ??= { samples: 0, items: 0, words: 0, max: 0, crowded: 0 }); a.samples += v.samples; a.items += v.items; a.words += v.words; a.crowded += v.crowded; a.max = Math.max(a.max, v.max); }
  for (const o of Object.values(out)) { const a = o._once; delete o._once; if (a?.samples) { o.onScreen = +(a.items / a.samples).toFixed(2); o.onScreenWords = +(a.words / a.samples).toFixed(1); o.mostAtOnce = a.max; o.crowdedPct = Math.round(a.crowded / a.samples * 100); } }
  return out;
}
