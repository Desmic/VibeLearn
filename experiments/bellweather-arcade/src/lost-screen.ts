import { save } from './save';

// (task UI1, FS1-R8) What stands on the page when there is no picture to draw on: the browser dropped the graphics, would not give any, or the city
// did not load. It was bare browser text and a browser's button on black; it is the lab's own monitor (the title's, its settings'), its picture gone.
// The style is in style.css (`.no-picture`). It is written into #loading, which the film, the lab and the pause card all leave in sight.

/** is there anything kept to come back to? The first level does not save yet, and a save of the old game's is nothing to it: the task that gives the
 *  level a save changes this line (UI1-R10) */
const kept = () => new URLSearchParams(location.search).get('level') !== 'city' && !!save.loadVerified();

/** the lines on the monitor; with `button`, its one lit row, which has the keys (a touch anywhere on the page does the same) */
export function noPicture(l: HTMLElement, lines: string[], button?: string, small?: string) {
  l.hidden = false; l.dataset.held = '1'; l.onclick = null; l.style.cursor = '';
  const box = document.createElement('div'); box.className = 'no-picture';
  box.innerHTML = '<div class="title-scan" aria-hidden="true"></div><div class="title-head" aria-hidden="true"><span>VIBELEARN // SIM-LAB</span><span class="title-rec">● NO PICTURE</span></div>';
  const say = (t: string, cls = '') => { const p = document.createElement('p'); p.textContent = t; p.className = cls; box.appendChild(p); };
  for (const t of lines) say('> ' + t); if (button && kept()) say('> Your progress is saved.');
  if (button) { const b = document.createElement('button'); b.type = 'button'; b.textContent = button; box.appendChild(b); l.onclick = () => location.reload(); l.style.cursor = 'pointer'; }
  if (small) say(small, 'small');
  l.replaceChildren(box); box.querySelector('button')?.focus({ preventScroll: true });
}

/** (task UI1) for any task: something the game cannot go on without did not load. Called while the city loads, it also stops the load there (main.ts's
 *  `pictureBack` waits while the monitor is held), so the message stays until the player opens the game again. It does not pause a game already in play.
 *  (UI1-R34, UI1-R39, MI1-R21) From then on graphics that are lost and given back leave it alone: `loadFailed` tells main.ts */
export const couldNotLoad = (line = 'The game could not load.') => { failed = true; noPicture(document.getElementById('loading')!, [line], 'Try again'); };   // (task UI1)
let failed = false;   // (task UI1)
export const loadFailed = () => failed;   // (task UI1)
