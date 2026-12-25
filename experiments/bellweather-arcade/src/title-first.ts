import { buildTitle } from './title';
import { savedGame, straightBack, type Checkpoint } from './save';   // (task SV1)
import { lab, titleLeadsToFilm } from './film/lab-first';
import { labRoom } from './film/film-sound';   // (task FS1)
import { quality, autoWasMeasured } from './quality';   // (task UI1, UI1-R37)

// (task FZ1) The title comes up before the city is built. Nothing on it needs the city, and building the city takes most of the
// time a load takes: it stood behind a loading page. main.ts calls `ready` when the city can be played; a press made before that
// is kept. Start leads to the film's lab lines at once (they wait for the city by themselves, src/opening-film.ts); Continue
// has only the black and the caret of index.html to wait in. The same questions main.ts asks before it builds a title.

const P = new URLSearchParams(location.search);
const wanted = P.get('study') === 'facade' && P.get('finish') === 'daylight' && P.get('render') === 'painted' && P.get('puzzle') !== '0' && P.get('story') !== '0' &&
  !P.get('lab') && !P.get('beat') && P.get('title') !== '0' && !P.get('capture') && !P.get('bench') && P.get('titlelab') !== '0' && !straightBack.asked /* (task SV1) a change of quality goes straight back into play */ &&
  // (a first visit on Auto measures the card and may open the page again: a press must not be lost to that; an Auto whose level is known,
  // from the address or from an earlier visit, measures nothing: PH1-R17, UI1-R37. A graphics card that has changed: main.ts asks `pressed`)   (task UI1)
  (quality().choice !== 'auto' || autoWasMeasured());   // (task UI1)

export interface TitleGame { start: () => void; resume: (at: Checkpoint | null) => void; /* (task SV1) null: the first level's own save */ settings: () => void; reduced: () => boolean; speak: (who: string, text: string) => number }
let game: TitleGame | null = null, kept: ((g: TitleGame) => void) | null = null;
const act = (f: (g: TitleGame) => void) => { if (game) f(game); else kept = f; };
const app = document.getElementById('app');

function open() {
  const saved = savedGame(); /* (task SV1) */ app!.classList.add('title-first');
  const over = () => app!.classList.remove('title-first');
  // (task FS1, CR3c-04) the lab's room is heard from the first touch, not when the city has been built
  const wake = () => { for (const e of ['pointerdown', 'keydown']) removeEventListener(e, wake, true); if (!game) labRoom(); }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, wake, true);
  const title = buildTitle({   // (task UI1)
    host: app!, resume: saved ? saved.name : null, /* (task SV1) */
    onStart: () => { over(); if (!game && titleLeadsToFilm) lab.ahead(); act(g => g.start()); },
    onContinue: () => { over(); if (!game && titleLeadsToFilm) lab.light(); /* (task FS1, F16) the light gathers there too */ act(g => lab.lifted(() => { if (saved) g.resume(saved.at); }));   /* (task UI1, FS1-R13) the saved game begins as the dark lifts, not behind it */ },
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
  /** (task UI1, UI1-R38) something was pressed and waits for the city: the page must not be opened again now */
  get pressed() { return !!kept; },
  /** the city can be played: what was pressed meanwhile happens now */
  ready(g: TitleGame) { game = g; const f = kept; kept = null; f?.(g); },
} : null;
