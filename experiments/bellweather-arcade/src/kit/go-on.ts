// A puzzle screen that only says "go on" carries on by itself once it has been read (task U, 28 Nov; Vision 2.0:
// "few confirmation taps"): the button stays as a way to go sooner, with an edge that drains while it waits, and the
// screen goes on by itself when the edge runs out. Any console (a station's own screen) uses it for the steps that
// are read, not decided: a verdict, a result, a "now this". A tap that is a real choice never goes through here.
//   goOn(row, 'Weave your own call', secsToRead(el), next, wait)
// `wait`: the console's own clock (a game-clock timer, or setTimeout): (ms, fn) => void.

/** seconds to read what a screen says (its sentences, not its buttons): ~200 words a minute and a beat, 2.4 s at least */
export function secsToRead(el: ParentNode, extra = 0): number {
  const words = [...el.querySelectorAll('p')].filter(p => !p.closest('button')).map(p => p.textContent ?? '').join(' ').split(/\s+/).filter(w => /[A-Za-z0-9]/.test(w)).length;
  return Math.max(2.4, 1.2 + words * .3) + extra;
}

/** put a self-going "go on" button in `row`; `next` runs once, by the tap or by the clock. Returns a cancel. */
export function goOn(row: Element, label: string, secs: number, next: () => void, wait: (ms: number, fn: () => void) => void = (ms, fn) => { window.setTimeout(fn, ms); }) {
  let done = false;
  row.innerHTML = '';
  const b = document.createElement('button'); b.className = 'primary go-on'; b.dataset.act = 'next'; b.textContent = label;
  b.style.setProperty('--wait', `${Math.round(secs * 1000)}ms`);
  const go = () => { if (done || !b.isConnected) return; done = true; next(); };
  b.addEventListener('click', e => { e.stopPropagation(); go(); });
  row.appendChild(b);
  wait(secs * 1000, go);
  return () => { done = true; };
}
