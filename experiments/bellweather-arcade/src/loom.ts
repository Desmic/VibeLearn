import type { Guide } from './guide';
import type { Station } from './kit/station';
import { LOOM_PARTS, type LoomContent, type LoomMessage, type LoomPart } from './worlds/stop2-loom';
import { sfx } from './sfx';
import { cutsOf, cutAt } from './kit/pieces';
import { cutAnswers } from './kit/cuts';
import { goOn, secsToRead } from './kit/go-on';

// The Word Loom's console (Stop 2). It draws the six slots and the pieces and
// sends actions to the station; the rules (worlds/stop2-loom.ts) judge every
// choice and the station logs it. Three tries, as the house rule says:
//  1. guided: lift "Free | the | weaver" onto the rail (can't fail)
//  2. mark the cuts: where will the loom cut the Warden's long message? The spools show every piece it knows, and a
//     word on no spool is wound from them longest first, so the split (and the count) can be worked out. The player
//     taps the cuts between letters on the rail (each tap is a rules action, task P1-L3: the right marks are derived
//     from the spools, kit/cuts.ts); then, before the loom shows its cut, which word its eight slots still hold first
//     (the oldest pieces fall off: counted in words the jam fits, counted in pieces it does not); then the loom cuts,
//     both sets of cuts are shown together, and its rail drops what fell off the left (can fail)
//  3. build: weave your own call to free Tavi (do what, who, from what) from word tiles. The tiles go
//     on the rail as whole words; only when it weaves does the loom split them, so the call has to be
//     reasoned from the rule (run 29: the puzzles were "picking from 3 or 4 buttons… a bit guessable";
//     wanted "something to build myself"). The tempting verbs are short in letters, long in pieces.
// Task U (run 47: "a lot of reading … where I came closest to zoning out"): the loom tells it, not the console's
// sentences. The spools light for each piece, the count is live on the rail, the demo winds a word while the player
// watches, the pieces with no slot fall off the end; Tavi says the one fact in passing. Steps that are only read
// (the demo, the cut, a spill) go on by themselves (kit/go-on.ts); their button goes sooner.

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
  // (`fell`: the pieces with no slot, tumbling off the end of the rail; `left`: off its left end, the oldest first)
  // (task P1-L3: eight slots fit a phone held upright when each is as wide as its piece; what fell off the left is shown
  //  above the rail's left end, so the rail keeps the width)
  const SLOT = c.slots > 6 ? ' style="min-width:0;padding:0 4px"' : '', RAIL = c.slots > 6 ? ' style="gap:3px;padding:6px 5px"' : '';
  const rail = (filled: string[], over = 0, fell: string[] = [], left = false) => { const spill = over ? `<span class="loom-spill">${left ? '−' + over : '+' + over}${fell.map(p => ` <span class="loom-fell">${p}</span>`).join('')}</span>` : '';
    // (a phone held sideways has the width but not the height: there it sits on the rail, at its left end)
    const above = left && spill && innerWidth < 600;
    return `${above ? `<div style="text-align:left;margin:6px 0 -4px">${spill}</div>` : ''}<div class="loom-rail"${RAIL} aria-label="${filled.length} of ${c.slots} slots used">${left && !above ? spill.replace('class="loom-spill"', 'class="loom-spill" style="margin:0 4px 0 0"') : ''}${Array.from({ length: c.slots }, (_, i) =>
    `<span class="loom-slot${filled[i] ? ' full' : ''}"${SLOT}>${filled[i] ?? ''}</span>`).join('')}${left ? '' : spill}</div>`; };
  const S = c.says;
  // the console's own timer (real time, as its other animations); a screen that changed in the meantime is not touched
  const later = (ms: number, fn: () => void) => { const at = screen; window.setTimeout(() => { if (at === screen && active) fn(); }, ms); };
  let screen = 0;
  // the spools: every piece the loom knows (lit: the ones the pieces in view came from)
  const spools = (lit: string[] = []) => { const on = new Set(lit.map(p => p.toLowerCase()));
    return `<div class="loom-spools" aria-label="The pieces on the loom's spools">${c.vocab.map(v => `<span class="loom-spool${on.has(v) ? ' lit' : ''}">${v}</span>`).join('')}</div>`; };
  const head = (right = '') => `<div class="relay-head">WORD LOOM · <b>${c.slots}</b> SLOTS${right ? ` · <span class="live">${right}</span>` : ''}</div>`;
  const show = (html: string, wide = false) => { screen++; el.innerHTML = html; el.hidden = false; el.classList.toggle('wide', wide); active = true; o.host.classList.add('puzzle-mode'); };
  const close = () => { el.hidden = true; active = false; o.host.classList.remove('puzzle-mode'); el.onclick = null; };
  // a message as letters on the rail: every gap inside a word is a cut target (44 px wide, centred on the gap).
  // `mine`: the player's marks, `loom`: the loom's own cuts (both shown together once it has cut)
  const letters = (m: LoomMessage, mine: Set<string>, loom?: Set<string>) => `<div class="loom-letters">${m.text.split(' ').map((w, wi) =>
    `<span class="loom-lw">${[...w].map(ch => `<span class="loom-ch">${ch}</span>`).join('')}${[...w].slice(1).map((_, k) => { const id = `${wi}:${k + 1}`, a = mine.has(id), b = loom?.has(id);
      const cls = loom ? (a && b ? ' both' : b ? ' missed' : a ? ' extra' : '') : (a ? ' on' : '');
      return loom ? (a || b ? `<span class="loom-gap${cls}" style="--k:${k + 1}"></span>` : '') : `<button class="loom-gap${cls}" style="--k:${k + 1}" data-gap="${id}" data-action="gap.${wi}.${k + 1}" aria-label="Cut ${w.slice(0, k + 1)}|${w.slice(k + 1)}" aria-pressed="${a}"></button>`; }).join('')}</span>`).join('')}</div>`;
  /** the loom's own cuts in a message, as gap ids */
  const loomCuts = (m: LoomMessage) => new Set(m.pieces.flatMap((w, wi) => cutsOf(w).map(k => `${wi}:${k}`)));

  const guided = () => {
    view = 'guided';
    const lifted = st.state.lifted as number, words = c.guided.pieces.map(p => p.join(''));
    // no instructions: the next piece pulses, its spool lights as it lands, and the rail counts
    show(`${head()}${spools(words.slice(0, lifted))}
      <div class="rail-chips">${words.map((w, i) => `<button class="chip${i < lifted ? ' picked' : i === lifted ? ' next' : ''}" data-lift="${i}" data-action="lift" ${i < lifted ? 'disabled' : ''}>${w}</button>`).join('')}</div>
      ${rail(words.slice(0, lifted))}<div class="loom-count"><b>${lifted}</b> of ${c.slots} slots</div>`);
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b || b.disabled) return; e.stopPropagation();
      if (+(b.dataset.lift ?? -1) !== lifted) { sfx.boing(); return; }   // (the pulsing one is next: left to right)
      const r = st.act('lift'); if (!r.ok) return; sfx.place();
      if (r.events.includes('band-weaves')) { guided(); el.onclick = null; sfx.chime(); later(1100, () => demo()); return; }
      guided();
    };
  };
  // the band weaves; then the loom winds a word that is on no spool, while the player watches: longest piece first
  const demo = () => {
    const d = c.demo, dw = d.pieces[0];
    show(`${head()}${spools()}<div class="loom-demo"><span>“${d.text}”</span></div>${letters(d, new Set(), new Set())}<p class="relay-read loom-rule">${c.rule}</p>
      <div class="story-choices"></div>`, true);
    // the demo winds: the cut falls where the longest spool piece ends, and those spools light
    later(900, () => {
      el.querySelector('.loom-letters')!.outerHTML = letters(d, new Set(), loomCuts(d)).replace('loom-letters', 'loom-letters wound');
      el.querySelector('.loom-spools')!.outerHTML = spools(dw);
      el.querySelector('.loom-demo')!.innerHTML = `<span>“${d.text}”</span><span class="arrow">→</span><span>${dw.map(p => `<b>${p}</b>`).join(' + ')}</span>`; sfx.place();
      goOn(el.querySelector('.story-choices')!, S.toJam, secsToRead(el, 1.6), predict, later);
    });
  };
  // mark the cuts: tap between letters where the loom will cut the jammed message (each tap a rules action: the marks
  // are the rules' state, read back from it)
  const predict = () => {
    view = 'predict'; o.onShake?.(); sfx.whisper();
    const m = c.jammed;
    const mine = () => new Set(Object.keys(st.state).filter(k => k.startsWith('gap.') && st.state[k] === true).map(k => k.slice(4).replace('.', ':')));
    const draw = () => {
      const marks = mine(), n = m.text.split(' ').length + marks.size;
      show(`${head('JAMMED')}${spools()}<p class="relay-read">${S.predict}</p>
        ${letters(m, marks)}<div class="loom-count"><b>${n} pieces</b> · ${c.slots} slots</div>
        <div class="story-choices"><button class="primary" data-act="cut" data-action="cut">Cut it</button></div>`, true);
    };
    draw();
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b) return; e.stopPropagation();
      if (b.dataset.gap) { if (st.act('gap.' + b.dataset.gap.replace(':', '.')).ok) sfx.tap(); draw(); return; }
      if (b.dataset.act !== 'cut') return;
      const marks = mine(); sfx.tap(); const r = st.act('cut'); if (!r.ok) return;
      hearAsk(marks, !!r.judged[0]?.correct, !!r.judged[0]?.first);
    };
  };
  // (task P1-L3) before the loom shows its cut: which word do its slots still hold first? Each word is shown as the
  // player cut it, with their own count beside it (so a wrong cut leads on consistently; the rules judge the loom's truth)
  const CUT_BAR = '<i style="display:inline-block;width:2px;height:.9em;margin:0 3px;vertical-align:-.1em;background:currentColor;opacity:.55;border-radius:1px"></i>';
  const hearAsk = (marks: Set<string>, right: boolean, first: boolean) => {
    const m = c.jammed, ws = m.text.split(' '), n = ws.length + marks.size;
    const asCut = (w: string, wi: number) => cutAt(w, [...marks].filter(x => x.startsWith(wi + ':')).map(x => +x.split(':')[1])).join(CUT_BAR);
    show(`${head('JAMMED')}${spools()}<p class="relay-read">${S.hear.replace('{slots}', String(c.slots))}</p>
      <div class="rail-chips loom-hear">${ws.map((w, wi) => `<button class="chip" style="min-height:44px" data-hear="${wi}" data-action="hear.${wi}" aria-label="${w}">${asCut(w, wi)}</button>`).join('')}</div>
      <div class="loom-count"><b>${n} pieces</b> · ${c.slots} slots</div>`, true);
    el.onclick = e => {
      const b = (e.target as HTMLElement).closest('button'); if (!b?.dataset.hear) return; e.stopPropagation();
      sfx.tap(); const r = st.act('hear.' + b.dataset.hear); if (!r.ok) return;
      reveal(marks, right, first, !!r.judged[0]?.correct);
    };
  };
  // the loom cuts: its cuts under the player's, the pieces onto the eight slots, and the oldest fall off the left
  const reveal = (mine: Set<string>, right: boolean, first: boolean, heardRight = true) => {
    const m = c.jammed, flat = m.pieces.flat(), n = flat.length, theirs = loomCuts(m), missed = [...theirs].filter(x => !mine.has(x)).length, extra = [...mine].filter(x => !theirs.has(x)).length;
    el.onclick = null;
    // what the rail holds: the newest pieces; the oldest fell off its left end (kit/cuts.ts, from the spools and the slots)
    const A = cutAnswers(c.cuts), fell = A.fell.length, words: string[] = [];
    { let k = 0; for (const w of m.pieces) { const kept = w.filter(() => k++ >= fell); if (kept.length) words.push(kept.join('')); } }
    const said = right ? (first ? S.right : S.rightLater) : `${missed ? `${missed} cut${missed > 1 ? 's' : ''} missed` : ''}${missed && extra ? ', ' : ''}${extra ? `${extra} cut${extra > 1 ? 's' : ''} too many` : ''}.`;
    const heard = fell ? S.heard.replace('{fell}', A.fell.map(p => `“${p}”`).join(' ')).replace('{heard}', words.join(' ')) : S.heardAll;
    show(`${head('JAMMED')}${spools(flat)}<p class="relay-read">${said} <b>${n} pieces</b>. ${heard}</p>
      ${letters(m, mine, theirs)}<p class="loom-key"><span class="k-both">both</span><span class="k-missed">the loom's</span><span class="k-extra">only yours</span></p>
      ${rail(flat.slice(fell), fell, A.fell, true)}<div class="story-choices"></div>`, true);
    if (!right || !heardRight) sfx.boing(); else sfx.chime();
    // (a wrong mark gets longer to compare the two sets of cuts)
    // (task R: the call itself is made on Zip's ring, so once the loom has cut, the console is done)
    goOn(el.querySelector('.story-choices')!, S.toBuild, secsToRead(el, right ? 1.5 : 4), () => { if (st.state.phase === 'build') build(); else { close(); o.onDone(); } }, later);
  };
  const build = (msg = S.build) => {
    view = 'build';
    const full = PARTS.every(p => placed(p));
    show(`${head()}${spools()}<p class="relay-read">${msg}</p>
      ${PARTS.map(p => `<div class="loom-row"><span class="loom-row-label">${PART_LABEL[p]}</span>${partOrder[p].map(o => `<button class="chip loom-tile${st.state[p] === o.id ? ' picked' : ''}" data-part="${p}" data-o="${o.id}" data-action="${p}.${o.id}">${o.text}</button>`).join('')}</div>`).join('')}
      <div class="loom-call" aria-label="Your call">${PARTS.map(p => { const o = placed(p); return o ? `<button class="loom-call-word" data-clear="${p}" data-action="${p}.clear">${o.text}</button>` : `<span class="loom-call-gap">${PART_LABEL[p].toLowerCase()}…</span>`; }).join('')}</div>
      <div class="story-choices"><button class="primary" data-act="weave" data-action="weave" ${full ? '' : 'disabled'}>Weave</button></div>`, true);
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
    show(`${head(ok ? 'WEAVING' : 'JAMMED')}${spools(flat)}<div class="loom-pieces weaving">${pieceChips(m, c.slots)}</div>${rail(kept, n - c.slots, flat.slice(c.slots))}
      <p class="relay-read loom-verdict" hidden></p><div class="story-choices" hidden></div>`);
    // the pieces fly onto the rail one by one (the split is the reveal)
    el.querySelectorAll<HTMLElement>('.loom-piece').forEach((x, i) => { x.style.animationDelay = `${i * 110}ms`; });
    el.querySelectorAll<HTMLElement>('.loom-slot.full').forEach((x, i) => { x.style.animationDelay = `${i * 110 + 80}ms`; });
    window.setTimeout(() => { if (!active) return;
      const v = el.querySelector<HTMLElement>('.loom-verdict')!, ch = el.querySelector<HTMLElement>('.story-choices')!; v.hidden = false;
      if (ok) {
        sfx.chime();
        v.innerHTML = `<b>${n} pieces</b>. ${S.fits}`;
        later(2600, () => { close(); o.onDone(); });
        return;
      }
      sfx.boing(); o.onShake?.();
      // (what fell off is on the rail; the verdict names the word that broke)
      const split = words.filter(w => w.pieces.flat().length > w.pieces.length).map(w => `“${w.text}”`);
      v.innerHTML = `<b>${n} pieces</b>. ${split.length ? S.split.replace('{words}', split.join(' and ')) : S.spill}`;
      ch.hidden = false; goOn(ch, S.retry, secsToRead(el, 2.5), () => build(S.again), later);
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
