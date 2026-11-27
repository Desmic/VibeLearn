import type { Guide } from './guide';
import type { Station } from './kit/station';
import { LOOM_PARTS, type LoomContent, type LoomMessage, type LoomPart } from './worlds/stop2-loom';
import { sfx } from './sfx';
import { cutsOf } from './kit/pieces';

// The Word Loom's console (Stop 2). It draws the six slots and the pieces and
// sends actions to the station; the rules (worlds/stop2-loom.ts) judge every
// choice and the station logs it. Three tries, as the house rule says:
//  1. guided: lift "Free | the | weaver" onto the rail (can't fail)
//  2. mark the cuts: where will the loom cut the Warden's long message? The spools show every piece it knows, and a
//     word on no spool is wound from them longest first, so the split (and the count) can be worked out. The player
//     taps the cuts between letters on the rail; then the loom cuts, and both sets of cuts are shown together (can fail)
//  3. build: weave your own call to free Tavi (do what, who, from what) from word tiles. The tiles go
//     on the rail as whole words; only when it weaves does the loom split them, so the call has to be
//     reasoned from the rule (run 29: the puzzles were "picking from 3 or 4 buttons… a bit guessable";
//     wanted "something to build myself"). The tempting verbs are short in letters, long in pieces.

interface Opts { guide: Guide; host: HTMLElement; station: Station; onDone: () => void; onShake?: () => void;
  /** the call is weaving: its pieces, and whether it fits (the game can echo it on the loom in the world) */
  onWeave?: (pieces: number, fits: boolean) => void }

const COLORS = ['#ffb36b', '#9fe0d0', '#f6a9c0', '#cdb8ff', '#ffe08a', '#8fd3ff'];

export function buildLoom(o: Opts) {
  const g = o.guide, st = o.station, c = st.spec.content as unknown as LoomContent;
  const el = document.createElement('div'); el.className = 'loom-console'; el.hidden = true; o.host.appendChild(el);
  let active = false, view: 'guided' | 'predict' | 'build' = 'guided';
  const PARTS: LoomPart[] = ['verb', 'who', 'from'];
  const partOrder = Object.fromEntries(PARTS.map(p => [p, [...LOOM_PARTS[p]].map(o => ({ o, k: Math.random() })).sort((a, b) => a.k - b.k).map(x => x.o)])) as Record<LoomPart, (typeof LOOM_PARTS)[LoomPart][number][]>;
  const PART_LABEL: Record<LoomPart, string> = { verb: 'Do what', who: 'Who', from: 'From what' };
  const placed = (p: LoomPart) => LOOM_PARTS[p].find(o => o.id === st.state[p]) ?? null;

  // a message as coloured pieces; words keep their pieces together
  const pieceChips = (m: LoomMessage, upTo = Infinity) => {
    let n = 0;
    return m.pieces.map((w, wi) => `<span class="loom-word">${w.map(p => { const i = n++; return `<span class="loom-piece${i >= upTo ? ' over' : ''}" style="background:${COLORS[wi % COLORS.length]}">${p}</span>`; }).join('')}</span>`).join(' ');
  };
  const rail = (filled: string[], over = 0) => `<div class="loom-rail" aria-label="${filled.length} of ${c.slots} slots used">${Array.from({ length: c.slots }, (_, i) =>
    `<span class="loom-slot${filled[i] ? ' full' : ''}">${filled[i] ?? ''}</span>`).join('')}${over ? `<span class="loom-spill">+${over}</span>` : ''}</div>`;
  // the spools: every piece the loom knows (lit: the ones the pieces in view came from)
  const spools = (lit: string[] = []) => { const on = new Set(lit.map(p => p.toLowerCase()));
    return `<div class="loom-spools" aria-label="The pieces on the loom's spools">${c.vocab.map(v => `<span class="loom-spool${on.has(v) ? ' lit' : ''}">${v}</span>`).join('')}</div>`; };
  const head = (right = '') => `<div class="relay-head">WORD LOOM · <b>${c.slots}</b> SLOTS${right ? ` · <span class="live">${right}</span>` : ''}</div>`;
  const show = (html: string, wide = false) => { el.innerHTML = html; el.hidden = false; el.classList.toggle('wide', wide); active = true; o.host.classList.add('puzzle-mode'); };
  const close = () => { el.hidden = true; active = false; o.host.classList.remove('puzzle-mode'); el.onclick = null; };
  // a message as letters on the rail: every gap inside a word is a cut target (44 px wide, centred on the gap).
  // `mine`: the player's marks, `loom`: the loom's own cuts (both shown together once it has cut)
  const letters = (m: LoomMessage, mine: Set<string>, loom?: Set<string>) => `<div class="loom-letters">${m.text.split(' ').map((w, wi) =>
    `<span class="loom-lw">${[...w].map(ch => `<span class="loom-ch">${ch}</span>`).join('')}${[...w].slice(1).map((_, k) => { const id = `${wi}:${k + 1}`, a = mine.has(id), b = loom?.has(id);
      const cls = loom ? (a && b ? ' both' : b ? ' missed' : a ? ' extra' : '') : (a ? ' on' : '');
      return loom ? (a || b ? `<span class="loom-gap${cls}" style="--k:${k + 1}"></span>` : '') : `<button class="loom-gap${cls}" style="--k:${k + 1}" data-gap="${id}" aria-label="Cut ${w.slice(0, k + 1)}|${w.slice(k + 1)}" aria-pressed="${a}"></button>`; }).join('')}</span>`).join('')}</div>`;
  /** the loom's own cuts in a message, as gap ids */
  const loomCuts = (m: LoomMessage) => new Set(m.pieces.flatMap((w, wi) => cutsOf(w).map(k => `${wi}:${k}`)));
  const gapsIn = (m: LoomMessage) => m.text.split(' ').reduce((n, w) => n + w.length - 1, 0);

  const guided = () => {
    view = 'guided';
    const lifted = st.state.lifted as number, words = c.guided.pieces.map(p => p.join(''));
    show(`${head()}${spools(words.slice(0, lifted))}<p class="relay-read">Lift each piece onto the rail. <b>Tap them</b>, one by one.</p>
      <div class="rail-chips">${words.map((w, i) => `<button class="chip${i < lifted ? ' picked' : ''}" data-lift="${i}" data-action="lift" ${i < lifted ? 'disabled' : ''}>${w}</button>`).join('')}</div>
      ${rail(words.slice(0, lifted))}<p class="relay-read loom-count">${lifted} of ${c.slots} slots</p>`);
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b || b.disabled) return; e.stopPropagation();
      if (+(b.dataset.lift ?? -1) !== lifted) { g.toast('Left to right, one at a time', 1000); return; }
      const r = st.act('lift'); if (!r.ok) return; sfx.place();
      if (r.events.includes('band-weaves')) { guided(); el.onclick = null; sfx.chime(); setTimeout(() => ruleCard(), 1300); return; }
      guided();
    };
  };
  // the band weaves; then the loom winds a word that is on no spool, while the player watches: longest piece first
  const ruleCard = () => {
    const d = c.demo, dw = d.pieces[0];
    show(`${head()}${spools()}<p class="relay-read">The band weaves a little. Three words, each on a spool: <b>three pieces</b>.</p>
      <p class="relay-read loom-demo-line">“${d.text}” is on no spool.</p>${letters(d, new Set(), new Set())}<p class="relay-notes">${c.rule}</p>
      <div class="story-choices"><button class="primary" data-act="next">Got it</button></div>`, true);
    // the demo winds: the cut falls where the longest spool piece ends, and those spools light
    setTimeout(() => { if (view !== 'guided' || !active) return;
      el.querySelector('.loom-letters')!.outerHTML = letters(d, new Set(), loomCuts(d)).replace('loom-letters', 'loom-letters wound');
      el.querySelector('.loom-spools')!.outerHTML = spools(dw);
      const line = el.querySelector('.loom-demo-line'); if (line) line.innerHTML = `“${d.text}” is on no spool: the loom winds <b>${dw.join(' + ')}</b>.`; sfx.place(); }, 900);
    el.onclick = e => { const b = (e.target as HTMLElement).closest('button'); if (!b) return; e.stopPropagation(); sfx.tap(); predict(); };
  };
  // mark the cuts: tap between letters where the loom will cut the jammed message
  const predict = () => {
    view = 'predict'; o.onShake?.(); sfx.whisper();
    const m = c.jammed, mine = new Set<string>(), all = gapsIn(m), right = loomCuts(m);
    /** which rules action the marks are, as they stand */
    const judged = () => mine.size === 0 ? c.marks.words : mine.size === all ? c.marks.letters : mine.size === right.size && [...mine].every(x => right.has(x)) ? c.marks.right : c.marks.other;
    const draw = () => {
      const n = m.text.split(' ').length + mine.size;
      show(`${head('JAMMED')}${spools()}<p class="relay-read">The Warden jammed in: “${m.text}”. Where will the loom <b>cut</b> it? <b>Tap between letters.</b></p>
        ${letters(m, mine)}<p class="relay-read loom-count">Your cuts make <b>${n} pieces</b> for ${c.slots} slots</p>
        <div class="story-choices"><button class="primary" data-act="cut" data-action="${judged()}">Cut it</button></div>`, true);
    };
    draw();
    // tests (docs/TEST-CONTRACT: a control whose rules action follows what the player marked): set the marks a player
    // would make for one of the actions, so a bot playing from the rules can then press the tagged button
    const W = window as unknown as { __vlEditor?: { actions: string[]; set: (a: string) => boolean } | null };
    W.__vlEditor = { actions: Object.values(c.marks), set: a => {
      mine.clear(); const ids = m.text.split(' ').flatMap((w, wi) => [...w].slice(1).map((_, k) => `${wi}:${k + 1}`));
      if (a === c.marks.right) right.forEach(x => mine.add(x)); else if (a === c.marks.letters) ids.forEach(x => mine.add(x)); else if (a === c.marks.other) mine.add(ids.find(x => !right.has(x))!); else if (a !== c.marks.words) return false;
      draw(); return true; } };
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.gap) { const id = b.dataset.gap; if (mine.has(id)) mine.delete(id); else mine.add(id); sfx.tap(); draw(); return; }
      if (b.dataset.act !== 'cut') return;
      sfx.tap(); const r = st.act(judged()); if (!r.ok) return;
      W.__vlEditor = null;
      reveal(new Set(mine), !!r.judged[0]?.correct, !!r.judged[0]?.first);
    };
  };
  // the loom cuts: its cuts under the player's, the pieces onto the six slots, and what has no slot
  const reveal = (mine: Set<string>, right: boolean, first: boolean) => {
    const m = c.jammed, n = m.pieces.flat().length, theirs = loomCuts(m), missed = [...theirs].filter(x => !mine.has(x)).length, extra = [...mine].filter(x => !theirs.has(x)).length;
    el.onclick = null;
    const said = right ? (first ? 'Every cut right!' : 'Every cut right this time.') : `${missed ? `${missed} cut${missed > 1 ? 's' : ''} missed` : ''}${missed && extra ? ', ' : ''}${extra ? `${extra} cut${extra > 1 ? 's' : ''} too many` : ''}.`;
    show(`${head('JAMMED')}${spools(m.pieces.flat())}<p class="relay-read">${said} The loom cuts it into <b>${n} pieces</b>:</p>
      ${letters(m, mine, theirs)}<p class="loom-key"><span class="k-both">both</span><span class="k-missed">the loom's</span><span class="k-extra">only yours</span></p>
      ${rail(m.pieces.flat().slice(0, c.slots), n - c.slots)}
      <p class="relay-read">${n} pieces, ${c.slots} slots: <b>${m.pieces.flat().slice(c.slots).map(p => `“${p}”`).join(', ')}</b> ${n - c.slots === 1 ? 'has' : 'have'} no slot. <b>Too many!</b></p>
      <div class="story-choices"><button class="primary" data-act="next">Weave your own call</button></div>`, true);
    if (!right) sfx.boing(); else sfx.chime();
    el.onclick = ev => { const bb = (ev.target as HTMLElement).closest('button'); if (!bb) return; ev.stopPropagation(); sfx.tap(); build(); };
  };
  const build = (msg = 'Weave a call that frees Tavi: <b>do what</b>, <b>who</b>, <b>from what</b>. It must fit <b>six slots</b>.') => {
    view = 'build';
    const full = PARTS.every(p => placed(p));
    show(`${head()}${spools()}<p class="relay-read">${msg}</p>
      ${PARTS.map(p => `<div class="loom-row"><span class="loom-row-label">${PART_LABEL[p]}</span>${partOrder[p].map(o => `<button class="chip loom-tile${st.state[p] === o.id ? ' picked' : ''}" data-part="${p}" data-o="${o.id}" data-action="${p}.${o.id}">${o.text}</button>`).join('')}</div>`).join('')}
      <div class="loom-call" aria-label="Your call">${PARTS.map(p => { const o = placed(p); return o ? `<button class="loom-call-word" data-clear="${p}" data-action="${p}.clear">${o.text}</button>` : `<span class="loom-call-gap">${PART_LABEL[p].toLowerCase()}…</span>`; }).join('')}</div>
      <div class="story-choices"><button class="primary" data-act="weave" data-action="weave" ${full ? '' : 'disabled'}>Weave</button></div>`);
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b || (b as HTMLButtonElement).disabled) return; e.stopPropagation(); sfx.tap();
      if (b.dataset.clear) { st.act(`${b.dataset.clear}.clear`); build(); return; }
      if (b.dataset.part) {
        const p = b.dataset.part as LoomPart;
        if (st.state[p] === b.dataset.o) { st.act(`${p}.clear`); build(); return; }   // tapped again: off the rail
        if (st.state[p] !== 'none') st.act(`${p}.clear`);                                 // another choice: swap it
        if (st.act(`${p}.${b.dataset.o}`).ok) sfx.place(); build(); return;
      }
      if (b.dataset.act === 'weave') weave();
    };
  };
  // the loom splits the call, piece by piece onto the rail; what doesn't fit falls off the end
  const weave = () => {
    const words = PARTS.map(p => placed(p)!), m: LoomMessage = { id: 'built', text: words.map(o => o.text).join(' '), pieces: words.flatMap(o => o.pieces.map(x => [...x])) };
    const r = st.act('weave'); if (!r.ok) return;
    const flat = m.pieces.flat(), n = flat.length, kept = flat.slice(0, c.slots), ok = r.events.includes('tavi-free');
    el.onclick = null; sfx.whoosh(); o.onWeave?.(n, ok);
    show(`${head(ok ? 'WEAVING' : 'JAMMED')}${spools(flat)}<div class="loom-pieces weaving">${pieceChips(m, c.slots)}</div>${rail(kept, n - c.slots)}
      <p class="relay-read loom-verdict" hidden></p><div class="story-choices" hidden></div>`);
    // the pieces fly onto the rail one by one (the split is the reveal)
    el.querySelectorAll<HTMLElement>('.loom-piece').forEach((x, i) => { x.style.animationDelay = `${i * 110}ms`; });
    el.querySelectorAll<HTMLElement>('.loom-slot.full').forEach((x, i) => { x.style.animationDelay = `${i * 110 + 80}ms`; });
    setTimeout(() => {
      const v = el.querySelector<HTMLElement>('.loom-verdict')!, ch = el.querySelector<HTMLElement>('.story-choices')!; v.hidden = false;
      if (ok) {
        sfx.chime(); g.toast('It fits!', 1200);
        v.innerHTML = `<b>${n} pieces</b>, ${c.slots} slots. <b>It fits.</b> The band weaves: “${m.text}.”`;
        setTimeout(() => { close(); o.onDone(); }, 2600);
        return;
      }
      sfx.boing(); g.toast('Too many pieces!', 1200); o.onShake?.();
      const split = words.filter(w => w.pieces.flat().length > w.pieces.length).map(w => `“${w.text}”`);
      v.innerHTML = `<b>${n} pieces</b> for ${c.slots} slots. The end fell off: the loom wove “${kept.join(' ')}…”${split.length ? ` ${split.join(' and ')} broke into parts.` : ''}`;
      ch.hidden = false; ch.innerHTML = '<button class="primary" data-act="again">Change the call</button>';
      el.onclick = ev => { const bb = (ev.target as HTMLElement).closest('button'); if (!bb) return; ev.stopPropagation(); sfx.tap(); build('Count <b>pieces</b>, not letters. Change a word or two, then weave again.'); };
    }, n * 110 + 700);
  };

  return {
    get active() { return active; },
    get view() { return view; },
    /** open at whatever step the rules are on */
    open() {
      const p = st.state.phase;
      if (p === 'guided') guided(); else if (p === 'predict') predict(); else if (p === 'build') build();
    },
    close,
  };
}
