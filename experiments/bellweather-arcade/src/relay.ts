import type { Guide } from './guide';
import { sfx } from './sfx';
import type { Station } from './kit/station';
import { ladderEngine, type LadderSpec } from './kit/ladder';
import { RELAY_CARDS } from './worlds/first-words-rules';
import { FIRST_WORDS_L1 } from './worlds/first-words-story';
import { goOn, secsToRead } from './kit/go-on';

// Speech 2b: call Mira from the relay (the changed case: new purpose, new
// cards, less help). Two hands-on steps on the relay's own console:
//  1. Tune the dial to a channel and call. The pinned notes say which channel
//     is Mira's; the others are funny dead ends (the Warden picks up on 3).
//  2. The jam knocks the dial loose: the relay now goes by the words on its
//     line, in order, and finishes the message itself with a next-word engine
//     that has read its own log (task P1-L2: rules/RELAY_LADDER). It heard four
//     words, one of them the Warden's; put the ones it should read on its line,
//     in order, then Send. Its log is on the console: after a bare "it's" it
//     says "over"; after "Channel 7. Mira," it goes on "it's Zip."
// First choices are logged apart from retries (same rules as the skiff).

interface Opts { guide: Guide; host: HTMLElement; station: Station; onDone: () => void; ping: () => void; /** (task P1-Y3) Mira has answered: the call is made (before its banner and the stop's rank) */ onReached?: () => void }
/** how the relay's words are written on its console (the engine reads them lower case, "seven" for the card) */
const LABEL: Record<string, string> = { ...Object.fromEntries(RELAY_CARDS.map(c => [c.w, c.label])), zip: 'Zip', over: 'over', lanterns: 'lanterns', tonight: 'tonight' };
const shown = (ws: string[]) => ws.map(w => LABEL[w] ?? w).join(' ');
/** a line as it goes out: a full stop at the end, a capital after each one */
const sent = (ws: string[]) => (shown(ws).replace(/[.,]$/, '') + '.').replace(/(^|[.!?] )([a-z])/g, (_, a: string, b: string) => a + b.toUpperCase());

export function buildRelay(o: Opts) {
  const g = o.guide;
  const el = document.createElement('div'); el.className = 'relay-console'; el.hidden = true; o.host.appendChild(el);
  let active = false; const st = o.station;
  const RELAY_NOTES = String(st.spec.content?.pinned ?? ''), LOG = (st.spec.content?.log ?? []) as string[];
  const L = st.spec.content!.ladder as LadderSpec, eng = ladderEngine(L), N = L.slots;
  // what the console shows comes from the rules' state
  const ch = () => st.state.channel as number;
  const line = () => Array.from({ length: N }, (_, i) => st.state['s' + i] as string).filter(w => w !== 'none');
  const hand = () => RELAY_CARDS.filter(c => st.state['has' + c.w] && !line().includes(c.w));

  const dialSvg = () => {
    const ticks = Array.from({ length: 9 }, (_, i) => {
      const a = (-135 + i * 33.75) * Math.PI / 180, x = 90 + Math.sin(a) * 70, y = 90 - Math.cos(a) * 70;
      return `<g class="relay-tick${i + 1 === ch() ? ' on' : ''}" data-ch="${i + 1}" data-action="tune.${i + 1}"><circle cx="${x}" cy="${y}" r="15"/><text x="${x}" y="${y + 5}" text-anchor="middle">${i + 1}</text></g>`;
    }).join('');
    const a = -135 + (ch() - 1) * 33.75;
    return `<svg class="relay-dial" viewBox="0 0 180 180" aria-label="Relay dial, channel ${ch()}"><circle cx="90" cy="90" r="46" class="knob"/><line x1="90" y1="90" x2="90" y2="52" class="needle" transform="rotate(${a} 90 90)"/><circle cx="90" cy="90" r="7" class="hub"/>${ticks}</svg>`;
  };
  const tune = (msg = 'Static… Turn the dial, then call.') => {
    active = true; g.close(); el.hidden = false; o.host.classList.add('puzzle-mode');
    el.innerHTML = `<div class="relay-head">RELAY · CH <b>${ch()}</b></div><p class="relay-notes">Pinned notes: ${RELAY_NOTES}</p>${dialSvg()}<p class="relay-read">${msg}</p><div class="story-choices"><button class="primary" data-act="call" data-action="call">Call on channel ${ch()}</button><button class="quiet" data-act="close">Step away</button></div>`;
  };
  // (run 29: "I already set the dial to 7?": once the line is live, the jam has knocked the dial loose, and it says so)
  // The line (its words in order, then the gap it fills itself) above the words it heard; its log under the head
  // (task P1-L2, P1-V's reading report: kept short; the log and the line show the rest)
  const words = (msg = 'The jam knocked the dial loose: it reads <b>only its line</b>, in order, and <b>finishes it</b> from its log.') => {
    active = true; g.close(); el.hidden = false; o.host.classList.add('puzzle-mode');
    const ln = line();
    el.innerHTML = `<div class="relay-head">RELAY · <span class="live">LIVE</span></div><p class="relay-notes">Its log: ${LOG.join(' · ')}</p>`
      + `<div class="rail-chips relay-line" aria-label="The relay's line"><span style="font:600 12px Trebuchet MS,Arial,sans-serif;color:#9fe0d0">Its line:</span>${ln.map((w, i) => `<button class="chip picked" data-i="${i}" data-action="unload.${i}" aria-label="Take off the line: ${LABEL[w] ?? w}">${LABEL[w] ?? w}</button>`).join('')}<span class="chip empty">…</span></div>`
      + `<div class="rail-chips relay-hand">${hand().map(c => `<button class="chip" data-w="${c.w}" data-action="load.${c.w}">${c.label}</button>`).join('')}</div>`
      + `<p class="relay-read">${msg}</p><div class="story-choices"><button class="primary" data-act="send" data-action="cast">Send</button></div>`;
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b || b.disabled) return; e.stopPropagation(); sfx.tap();
      if (b.dataset.w) { st.act('load.' + b.dataset.w); words(); return; }
      if (b.dataset.i) { st.act('unload.' + b.dataset.i); words(); return; }
      if (b.dataset.act === 'send') send();
    };
  };
  const call = () => {
    const r = st.act('call'); if (!r.ok) return;
    const heard = (e: string) => r.events.includes(e);
    el.onclick = null;
    if (heard('mira-answers')) {
      // the line is live: the four words it heard come in (the Warden's among them)
      for (const c of RELAY_CARDS) st.act('absorb.' + c.w);
      sfx.hum(1.5); o.ping(); el.querySelector('.relay-read')!.innerHTML = '<i>…Zip? Is that… you? I can barely hear—</i>'; setTimeout(() => words(), 1600); return;
    }
    if (heard('warden-answers')) { sfx.whisper(); tuneAfter(`<b>Warden:</b> “${[FIRST_WORDS_L1.thoughts['relay-warden'].text].flat().join(' ')}”`, () => g.thinkOnce('relay-3', 'That note about channel 3 was his. Of course it was.')); return; }
    if (heard('festival-radio')) { for (let i = 0; i < 5; i++) setTimeout(() => sfx.speak(1), i * 140); tuneAfter('♪ <i>…and the festival lantern contest goes to… everyone! ♪</i>'); return; }
    sfx.static(); tuneAfter('Only static. Nobody\'s on channel ' + ch() + '.');
  };
  const tuneAfter = (msg: string, then?: () => void) => { tune(msg); bind(); then?.(); };
  const send = () => {
    const ring = line(), r = st.act('cast'); if (!r.ok) return;
    if (r.events.includes('nothing-loaded')) { g.toast('Put a word on its line first', 1100); sfx.boing(); return; }
    // what it made: the engine's own words after the line (the rules said what that does)
    const out = r.events.find(e => e.startsWith('outcome:'))?.slice(8), made = eng.cast(ring).adds.filter(w => w !== L.engine.end);
    // the payoff, seen: the relay reads its line and makes the rest into the gap
    // (run 23: "I never saw what word the relay put in the … slot; it cut to Mira")
    if (out === 'awake') {
      for (const b of el.querySelectorAll('button')) (b as HTMLButtonElement).disabled = true;
      const gap = el.querySelector('.chip.empty');
      if (gap) gap.replaceWith(...made.map(w => { const c = document.createElement('span'); c.className = 'chip made'; c.textContent = (LABEL[w] ?? w) + (w === made[made.length - 1] ? '.' : ''); return c; }));
      el.querySelector('.relay-read')!.innerHTML = `It made the rest itself: <b>“${shown(made)}.”</b>`;
      // held until the player moves on (run 30 still missed it at 1.9 s: "I never saw what next word the relay produced")
      sfx.hum(1);
      // (task U: then it goes on by itself, after a read; its button goes sooner)
      const row = el.querySelector('.story-choices'); el.onclick = null; if (row) goOn(row, 'Hear Mira', secsToRead(el, 2), () => { sfx.tap(); finish(); });
      return;
    }
    sfx.boing();
    const line2 = sent([...ring, ...made]);
    const msg = out === 'jammed' ? `It sent <b>“${line2}”</b> Mira: “Zip?! Never!”`
      // (the context: with nothing before it, "it's" goes the way its log goes most)
      : out === 'over' ? `It sent <b>“${line2}”</b> Mira: “Zip, don't you give up!”`
      // run 29: "I already set the dial to 7?… a bit unfair": say why the dial didn't count (that is the lesson)
      : out === 'nothing' ? 'No “Channel 7.” first, so it fell back to channel 3. <b>Warden:</b> “Hello again.”'
        : `It sent <b>“${line2}”</b> Mira: “Who is this?”`;
    if (out === 'nothing' || out === 'jammed') sfx.whisper();
    words(msg);
  };
  const finish = () => {
    sfx.chime(); o.ping(); el.hidden = true; active = false; o.host.classList.remove('puzzle-mode'); o.onReached?.();
    g.say('Zip! I kept the lantern. Follow my marks. They\'re taking us past Loom Isle.', [{ label: 'I\'m coming', kind: 'primary', act: () =>
      st.finish(() => o.onDone()) }], { speaker: 'Mira', via: 'Relay' });
  };
  const bind = () => {
    el.onclick = e => {
      const t = e.target as Element, tick = t.closest('.relay-tick') as SVGGElement | null, b = t.closest('button');
      if (tick) { e.stopPropagation(); st.act('tune.' + (tick.dataset.ch ?? 1)); sfx.static(); tune(); bind(); return; }
      if (!b) return; e.stopPropagation(); sfx.tap();
      if (b.dataset.act === 'call') call();
      else if (b.dataset.act === 'close') { el.hidden = true; active = false; o.host.classList.remove('puzzle-mode'); }
    };
  };
  return {
    pinned: RELAY_NOTES,
    get active() { return active; },
    // (once the line is live it opens on the line)
    open() { if (st.state.line === 'live') words(); else { tune(); bind(); } },
  };
}
