import { buildTitle } from './title';
import { save, PLACE } from './save';
import { lab, titleLeadsToFilm } from './film/lab-first';
import { labRoom } from './film/film-sound';   // (task FS1)

// (task FZ1) The title comes up before the city is built. Nothing on it needs the city, and building the city takes most of the
// time a load takes: it stood behind a loading page. main.ts calls `ready` when the city can be played; a press made before that
// is kept. Start leads to the film's lab lines at once (they wait for the city by themselves, src/opening-film.ts); Continue
// has only the black and the caret of index.html to wait in. The same questions main.ts asks before it builds a title.

const P = new URLSearchParams(location.search);
const wanted = P.get('study') === 'facade' && P.get('finish') === 'daylight' && P.get('render') === 'painted' && P.get('puzzle') !== '0' && P.get('story') !== '0' &&
  !P.get('lab') && !P.get('beat') && P.get('title') !== '0' && !P.get('capture') && !P.get('bench') && P.get('titlelab') !== '0' &&
  // (a first visit on Auto measures the card and may open the page again: a press must not be lost to that; an Auto that already names its level,
  // auto=medium, measures nothing: PH1-R17)   (task UI1)
  (['low', 'medium', 'high'].includes(P.get('quality') ?? '') || (P.get('quality') === 'auto' && ['medium', 'high'].includes(P.get('auto') ?? '')));   // (task UI1)

export interface TitleGame { start: () => void; resume: (at: NonNullable<ReturnType<typeof save.loadVerified>>['at']) => void; settings: () => void; reduced: () => boolean; speak: (who: string, text: string) => number }
let game: TitleGame | null = null, kept: ((g: TitleGame) => void) | null = null;
const act = (f: (g: TitleGame) => void) => { if (game) f(game); else kept = f; };
const app = document.getElementById('app');

function open() {
  const saved = save.loadVerified(); app!.classList.add('title-first');
  const over = () => app!.classList.remove('title-first');
  // (task FS1, CR3c-04) the lab's room is heard from the first touch, not when the city has been built
  const wake = () => { for (const e of ['pointerdown', 'keydown']) removeEventListener(e, wake, true); if (!game) labRoom(); }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, true);
  const title = buildTitle({   // (task UI1)
    host: app!, resume: saved ? PLACE[saved.at] : null,
    onStart: () => { over(); if (!game && titleLeadsToFilm) lab.ahead(); act(g => g.start()); },
    onContinue: () => { over(); if (!game && titleLeadsToFilm) lab.light(); /* (task FS1, F16) the light gathers there too */ act(g => { if (saved) g.resume(saved.at); lab.lifted(); }); },
    onGraphics: () => act(g => g.settings()),
    early: () => !game,
    reduced: () => game?.reduced() ?? matchMedia('(prefers-reduced-motion: reduce)').matches,
    speak: (who, text) => game?.speak(who, text) ?? 0,
  });
  // (task UI1, UI1-R23) Escape from the page's opening: the title's own Settings row, which says it waits and opens them when it can. main.ts listens only
  // once the city is built; from `ready` on Escape is its
  addEventListener('keydown', e => { if (e.code !== 'Escape' || game) return; e.preventDefault(); if (title.active && !title.starting && !document.querySelector('#loading[data-held]')) document.querySelector<HTMLElement>('.title-menu [data-act=graphics]')?.click(); });
  return title;
}
export const titleFirst = wanted && app ? {
  title: open(),
  /** the city can be played: what was pressed meanwhile happens now */
  ready(g: TitleGame) { game = g; const f = kept; kept = null; f?.(g); },
} : null;
