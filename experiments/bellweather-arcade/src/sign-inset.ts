import * as T from 'three';
import { sayingsInWorld, signFace, signsLit, type SignFace } from './kit/sayings';
import { allStations, stationActs } from './kit/station';
import type { LadderSpec, ReachStep, Sayings } from './kit/ladder';
import type { Overlay } from './kit/overlay';

// A sign close up (task P1-V2; P1-V's frames: from the play camera a sign's writing is a few pixels high, and in the ring
// it is not in view at all). The sign itself lights; beside it a close-up of its face, the same paper, ink, frame and title,
// its lines and their read-counts at a size a phone can read. It shows while Zip reads a sign on foot (pinned by the sign,
// or at the screen's edge toward it), and in his engine's ring whenever a sign matters there: as a twist's words come
// into reach (the signs whose lines carry the counts that tell them apart), and whenever the ring lights a sign (a
// hint's evidence; a guess's threads have their own notes at the signs, so the close-up steps aside for them). Data, not special cases: a twist is a ladder step that comes after an outcome;
// its signs are the written places whose lines say one of its new words and the place the machine must reach, else the
// place its hint lights, else the places that name where it must reach.
// In the ring it steps back (task P1-G, blind run 48: "festival board stays up while casting, captions pile up"): a sign's
// close-up shows when it first matters; once the player has cast with it in view it folds to a small chip with the sign's
// title, and a tap on the chip brings it back (until the next cast). A sign that comes to matter anew shows in full again.

const STOP = new Set(['the', 'a', 'an', 'to', 'of', 'at', 'in']);
/** at most this many faces at once */
const MOST = 2;
/** a twist's signs come up this long after the twist (the outcome that brought it plays first) */
const TWIST_AFTER = 2.5;

/** the signs a twist depends on (exported for tests) */
export function twistSigns(ladder: LadderSpec, sayings: Sayings, step: ReachStep): string[] {
  const written = sayings.places.filter(p => p.kind !== 'voice').map(p => p.id);
  const lines = (id: string) => sayings.lines.filter(l => l.place === id).map(l => l.line.toLowerCase());
  const has = (line: string, w: string) => new RegExp(`(^|[^a-z])${w.toLowerCase().replace(/[^a-z]/g, '')}([^a-z]|$)`).test(line);
  const goal = [...new Set((ladder.grammar.places ?? []).filter(p => p.goal).flatMap(p => p.words).filter(w => !STOP.has(w.toLowerCase())))];
  const fresh = step.words.filter(w => !(step.obvious ?? []).includes(w));
  let ids = written.filter(id => lines(id).some(l => fresh.some(w => has(l, w)) && goal.some(w => has(l, w))));
  if (!ids.length) ids = (step.hints ?? []).map(h => h.show).filter((x): x is string => !!x && written.includes(x));
  if (!ids.length) ids = written.filter(id => lines(id).some(l => goal.some(w => has(l, w))));
  return ids.slice(0, MOST);
}

export function buildSignInset(host: HTMLElement, overlay: Overlay) {
  const wrap = document.createElement('div'); wrap.className = 'sign-insets'; wrap.hidden = true; wrap.setAttribute('aria-live', 'polite'); host.appendChild(wrap);
  const cards = new Map<string, HTMLDivElement>();
  const card = (f: SignFace) => {
    let el = cards.get(f.id); if (el) return el;
    el = document.createElement('div'); el.className = 'sign-inset ' + f.kind; el.dataset.place = f.id;
    const L = f.look, fam = (font: string) => font.replace(/^.*?\d+px\s+/, '');   // ("600 42px Trebuchet MS, …" → its families)
    el.style.setProperty('--paper', L.paper); el.style.setProperty('--ink', L.ink); el.style.setProperty('--frame', L.frame); el.style.setProperty('--rule', L.rule);
    el.style.setProperty('--font', fam(L.font)); el.style.setProperty('--title-font', fam(L.title));
    if (f.title) { const t = document.createElement('div'); t.className = 'sign-title'; t.textContent = f.title; el.appendChild(t); }
    for (const l of f.lines) {
      const row = document.createElement('div'); row.className = 'sign-line'; const s = document.createElement('span'); s.textContent = l.line; row.appendChild(s);
      if (l.times) { const n = document.createElement('b'); n.className = 'sign-count'; n.textContent = '×' + l.times; row.appendChild(n); }
      el.appendChild(row);
    }
    cards.set(f.id, el); return el;
  };
  const log: { t: number; ids: string[]; why: string }[] = [];
  let reading: string | null = null, shownKey = '', mode: 'off' | 'world' | 'ring' = 'off';
  // the ring's close-ups folded to a chip (by the signs they show), and the chip itself
  const folded = new Set<string>(); let ringKey = '';
  const chip = document.createElement('button'); chip.className = 'sign-chip'; chip.type = 'button';
  chip.addEventListener('click', e => { e.stopPropagation(); folded.delete(ringKey); shownKey = ''; });
  chip.addEventListener('pointerdown', e => e.stopPropagation());

  const readAt = new T.Vector3();
  // a twist in Zip's ring: its signs, and when they come up (the game clock)
  let twist: { ids: string[]; at: number; lit?: boolean } | null = null, clock = 0, twistLit = false;
  stationActs.add(a => {
    // a cast with the close-up in view: it folds to its chip
    if (/^cast/.test(a.action) && mode === 'ring' && !wrap.hidden && ringKey && !folded.has(ringKey)) { folded.add(ringKey); shownKey = ''; log.push({ t: +clock.toFixed(1), ids: ringKey.split('|')[0].split(','), why: 'folded' }); }
    for (const e of a.events) {
      const m = /^reach:(.+)$/.exec(e); if (!m) continue;
      const st = allStations().reverse().find(s => s.spec.id === a.station), c = st?.spec.content as { ladder?: LadderSpec; sayings?: Sayings } | undefined;
      const step = c?.ladder?.reach.find(r => r.name === m[1]);
      if (!c?.ladder || !c.sayings || !step?.after) continue;
      // (a new twist: its signs matter anew, so they show in full again, however they were folded before: lit by a hint, or an
      // earlier twist's)
      const ids = twistSigns(c.ladder, c.sayings, step); if (ids.length) { twist = { ids, at: clock + TWIST_AFTER }; for (const k of [...folded]) if (k.split('|')[0].split(',').some(x => ids.includes(x))) folded.delete(k); }
    }
  });
  const show = (ids: string[], why: string) => {
    const faces = ids.map(signFace).filter((f): f is SignFace => !!f).slice(0, MOST), key = faces.map(f => f.id).join(',') + '|' + why;
    if (!faces.length) { hide(); return; }
    // (folded by what it shows and why: the same sign coming to matter for a new reason, a twist after a hint, shows in full)
    const ids0 = faces.map(f => f.id).join(',') + '|' + why, fold = why !== 'read' && folded.has(ids0); if (why !== 'read') ringKey = ids0;
    if (key + (fold ? '|chip' : '') !== shownKey) { shownKey = key + (fold ? '|chip' : '');
      if (fold) { chip.textContent = '📜 ' + faces.map(f => f.title || f.id).join(' · '); wrap.replaceChildren(chip); wrap.classList.add('folded'); }
      else { wrap.replaceChildren(...faces.map(card)); wrap.classList.remove('folded'); }
      wrap.hidden = false; log.push({ t: +clock.toFixed(1), ids: faces.map(f => f.id), why: fold ? why + ':chip' : why }); if (log.length > 30) log.shift(); }
  };
  const hide = () => { if (!wrap.hidden) { wrap.hidden = true; wrap.replaceChildren(); } shownKey = ''; if (mode === 'world') overlay.unpin('sign-inset'); mode = 'off'; };
  // in the ring: the first free place, from the screen boxes of its prompt, tray, dial, thoughts and buttons (a phone held
  // sideways has columns beside the ring; one held upright, the band over the tray)
  const UI = '.engine-prompt, .engine-tray, .holo-dial, .thought:not([hidden]), .context-act:not([hidden]), .speech:not([hidden]), .lab-cut:not([hidden]), #pause, .pause-btn';
  const placeInRing = () => {
    const W = host.clientWidth, H = host.clientHeight, w = wrap.offsetWidth, h = wrap.offsetHeight, hr = host.getBoundingClientRect();
    const boxes = [...host.querySelectorAll<HTMLElement>(UI)].filter(e => !e.hidden && e.offsetParent !== null).map(e => { const r = e.getBoundingClientRect(); return { x0: r.left - hr.left, y0: r.top - hr.top, x1: r.right - hr.left, y1: r.bottom - hr.top }; }).filter(r => r.x1 > r.x0 && r.y1 > r.y0);
    // (and off the engine's own guesses, drawn on the ring: its public account of where they are on screen)
    for (const f of (window as unknown as { __vlEngine?: { fan?: { x: number; y: number }[] } }).__vlEngine?.fan ?? []) boxes.push({ x0: f.x - hr.left - 56, y0: f.y - hr.top - 30, x1: f.x - hr.left + 56, y1: f.y - hr.top + 30 });
    const prompt = host.querySelector<HTMLElement>('.engine-prompt:not([hidden])')?.getBoundingClientRect(), tray = host.querySelector<HTMLElement>('.engine-tray:not([hidden])')?.getBoundingClientRect();
    const top = prompt ? prompt.bottom - hr.top + 8 : 12, bottom = (tray ? tray.top - hr.top : H) - 8 - h, m = 10;
    const spots = [[m, top], [W - w - m, top], [m, bottom], [W - w - m, bottom], [(W - w) / 2, bottom], [(W - w) / 2, top], [m, (top + bottom) / 2]].map(([x, y]) => [Math.max(m, Math.min(W - w - m, x)), Math.max(m, Math.min(H - h - m, y))]);
    const overlap = ([x, y]: number[]) => boxes.reduce((s, b) => s + Math.max(0, Math.min(x + w, b.x1) - Math.max(x, b.x0)) * Math.max(0, Math.min(y + h, b.y1) - Math.max(y, b.y0)), 0);
    let best = spots[0], bo = Infinity; for (const s of spots) { const o = overlap(s); if (o < bo - 1) { bo = o; best = s; } if (o === 0) break; }
    wrap.style.transform = `translate(${Math.round(best[0])}px, ${Math.round(best[1])}px)`;
  };
  const keepOff = () => { const hr = host.getBoundingClientRect(); return [...host.querySelectorAll<HTMLElement>('.context-act:not([hidden]), .target-brackets:not([hidden]), .goal-line:not([hidden]), .beacon-edge:not([hidden])')].map(e => e.getBoundingClientRect()).filter(r => r.width > 0)
    .map(r => ({ x0: r.left - hr.left - 6, y0: r.top - hr.top - 6, x1: r.right - hr.left + 6, y1: r.bottom - hr.top + 6 })); };
  return {
    /** signs that matter in the ring now, as a twist's do (a station's first step: the boards its hints point at, task P1-W) */
    matter(ids: string[]) { twist = { ids, at: clock + TWIST_AFTER }; for (const k of [...folded]) if (k.split('|')[0].split(',').some(x => ids.includes(x))) folded.delete(k); },
    /** Zip reads a sign on foot (null: he no longer does): its close-up shows by it while he reads */
    read(id: string | null) { reading = id; if (id) { const a = sayingsInWorld.all.map(b => b.anchor(id)).find(Boolean); if (a) readAt.copy(a).setY(a.y + .55); } },
    tick(dt: number) {
      clock += dt;
      const ring = host.matches('.engine-mode');
      if (!ring) { twist = null; if (twistLit) { twistLit = false; for (const b of sayingsInWorld.all) b.glow([]); } }
      if (ring) {
        // what matters in the ring: the twist's signs once they are due, and any sign the ring lights (a hint's evidence);
        // while a guess's threads are drawn, their own notes at the signs say it (no inset over them: one voice)
        if (host.querySelector('.thread-note:not([hidden])')) { if (mode !== 'off') hide(); return; }
        // (the twist's signs light too, once, as they come up: the sign itself still says where the close-up is from)
        if (twist && clock >= twist.at && !twist.lit) { twist.lit = true; twistLit = true; for (const b of sayingsInWorld.all) b.glow([...new Set([...signsLit(), ...twist.ids])]); }
        const lit = signsLit(), ids = [...(twist && clock >= twist.at ? twist.ids : []), ...lit.filter(x => !(twist && clock >= twist.at && twist.ids.includes(x)))];
        if (!ids.length) { if (mode !== 'off') hide(); return; }
        if (mode === 'world') overlay.unpin('sign-inset');
        mode = 'ring'; show(ids, twist && clock >= twist.at ? 'twist' : 'lit');
        wrap.classList.add('in-ring'); placeInRing(); return;
      }
      if (reading && !host.matches('.puzzle-mode, .cutscene, .card-open')) {
        show([reading], 'read');
        // (off the one button and its target, and off the goal line: the inset is read, the button is pressed)
        if (mode !== 'world') { mode = 'world'; wrap.classList.remove('in-ring'); wrap.style.transform = ''; overlay.pin('sign-inset', wrap, () => reading ? readAt : null, { rank: 9.7, edge: true, keep: true, lift: 10, avoid: keepOff }); }
        return;
      }
      if (mode !== 'off') hide();
    },
    /** for tests: what shows now, and what was shown */
    get state() { return { shown: wrap.hidden || wrap.classList.contains('folded') ? [] : [...wrap.children].map(e => (e as HTMLElement).dataset.place), chip: !wrap.hidden && wrap.classList.contains('folded'), folded: [...folded], mode, twist: twist ? { ...twist, ids: [...twist.ids] } : null, log: log.slice() }; },
  };
}
export type SignInset = ReturnType<typeof buildSignInset>;
