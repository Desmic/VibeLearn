// The journal page of a game's menu (task J2): the Misfires found (cards that turn over: the funny outcome on the
// front, the real fact on the back), each stop's stars with their reasons and its best rank, and the rare words found.
// The game gives what to show each time the page opens (it reads its own state); this draws it. Game-agnostic.

export interface JournalCard { id: string; title: string; found: boolean; front: string; back: string; where: string }
export interface JournalStop { name: string; rank?: string | null; stars: { got: boolean; goal: string; reason: string }[] }
export interface JournalWord { word: string; found: boolean; where: string; used: boolean }
export interface JournalView {
  title: string; count: string; turn: string;
  cards: JournalCard[];
  stopsTitle?: string; stops?: JournalStop[];
  wordsTitle?: string; words?: JournalWord[];
}

export function buildJournal(view: () => JournalView) {
  const root = document.createElement('div'); root.className = 'journal';
  const turned = new Set<string>();
  const el = <K extends keyof HTMLElementTagNameMap>(tag: K, cls: string, text?: string) => { const e = document.createElement(tag); e.className = cls; if (text !== undefined) e.textContent = text; return e; };
  const draw = () => {
    const v = view(); root.innerHTML = '';
    const head = el('div', 'journal-head'); head.append(el('b', '', v.title), el('span', 'journal-count', v.count)); root.appendChild(head);
    if (v.cards.some(c => c.found)) root.appendChild(el('p', 'journal-turn', v.turn));
    const grid = el('div', 'journal-cards'); root.appendChild(grid);
    for (const c of v.cards) {
      const b = el('button', 'journal-card' + (c.found ? ' found' : '') + (turned.has(c.id) ? ' turned' : '')); b.type = 'button'; b.dataset.card = c.id;
      b.setAttribute('aria-pressed', String(turned.has(c.id)));
      if (c.found) {
        b.append(el('b', '', c.title), el('span', 'journal-side', turned.has(c.id) ? c.back : c.front));
        b.addEventListener('click', e => { e.stopPropagation(); if (turned.has(c.id)) turned.delete(c.id); else turned.add(c.id); draw(); });
      } else { b.disabled = true; b.append(el('b', '', '?  ?  ?'), el('span', 'journal-side', c.where)); }
      grid.appendChild(b);
    }
    if (v.stops?.length) {
      root.appendChild(el('p', 'journal-sub', v.stopsTitle ?? 'Stars'));
      for (const s of v.stops) {
        const box = el('div', 'journal-stop'); const h = el('div', 'journal-stop-head'); h.append(el('b', '', s.name)); if (s.rank) h.append(el('span', 'journal-rank', s.rank)); box.appendChild(h);
        const ul = el('ul', 'journal-stars');
        for (const r of s.stars) { const li = el('li', r.got ? 'on' : '', (r.got ? '★ ' : '☆ ') + (r.got ? r.reason : r.goal)); ul.appendChild(li); }
        box.appendChild(ul); root.appendChild(box);
      }
    }
    if (v.words?.length) {
      root.appendChild(el('p', 'journal-sub', v.wordsTitle ?? 'Rare words'));
      const ul = el('ul', 'journal-words');
      for (const w of v.words) ul.appendChild(el('li', (w.found ? 'on' : '') + (w.used ? ' used' : ''), w.found ? `✦ “${w.word}”: ${w.where}` : `✧ ${w.where}`));
      root.appendChild(ul);
    }
  };
  return { root, draw };
}
