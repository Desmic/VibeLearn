// The First Words' save: the kit's save (kit/save.ts) with this game's keys and checkpoints.
import { createSave } from './kit/save';
import { GAME } from './game';
import { FIRST_LEVEL_PROGRESS, type LevelPlace } from './worlds/first-words-progress';   // (task SV1)
export type Checkpoint = 'spark' | 'skiff' | 'land' | 'gate-open' | 'loom' | 'loom-done' | 'chime' | 'chime-done';
export const PLACE = GAME.progress.names as Record<Checkpoint, string>;
export const save = createSave<Checkpoint>(GAME.storage, GAME.progress);

// (task SV1) The new first level's own save. Only the place is under a new key: what was answered on this device still counts as answered.
// The old story's save above is neither read, changed nor deleted by this level.   (task SV1)
export const LEVEL_KEYS = { save: 'bellweather.first-level.save.v1', learning: GAME.storage.learning, decided: GAME.storage.decided, seen: 'bellweather.first-level.seen.v1', later: 'bellweather.first-level.save.later', look: 'bellweather.first-level.look.v1' /* (task TG1) */ };   // (task SV1)
export const levelSave = createSave<LevelPlace>(LEVEL_KEYS, FIRST_LEVEL_PROGRESS);   // (task SV1)
/** (task TG1) `told` hears of each write of the save (src/last-look.ts keeps a picture beside it); a cleared save takes the picture with it */   // (task TG1)
export const levelSaved: { told: ((at: LevelPlace) => void) | null } = { told: null };   // (task TG1)
{ const { set, clear } = levelSave; levelSave.set = at => { set(at); levelSaved.told?.(at); }; levelSave.clear = () => { clear(); try { localStorage.removeItem(LEVEL_KEYS.look); } catch { /* no storage */ } }; }   // (task TG1)

/** (task SV1, SV1-D5) a save a later build wrote: its place may be unknown here, or its facts newer. `v`: the newest version this build writes */   // (task SV1)
export function fromLater(v: number): boolean { try { const s = JSON.parse(localStorage.getItem(LEVEL_KEYS.save) || 'null'); return !!s && typeof s.at === 'string' && Number(s.level?.v) > v; } catch { return false; } }   // (task SV1)
/** (task SV1, SV1-D5) it is set aside, whole, before this build writes its own over it */   // (task SV1)
export function setAside() { try { const s = localStorage.getItem(LEVEL_KEYS.save); if (s) localStorage.setItem(LEVEL_KEYS.later, s); } catch { /* no storage */ } }   // (task SV1)

/** (task SV1) the scenes that have been seen to their end on this device; a new game does not forget them */
export type LevelScene = 'film' | 'warden' | 'gate' | 'lab';   // (task SV1)
export const seenScenes = {   // (task SV1)
  all(): LevelScene[] { try { const v = JSON.parse(localStorage.getItem(LEVEL_KEYS.seen) || '[]'); return Array.isArray(v) ? v : []; } catch { return []; } },   // (task SV1)
  has(s: LevelScene) { return seenScenes.all().includes(s); },   // (task SV1)
  mark(s: LevelScene) { const a = seenScenes.all(); if (a.includes(s)) return; try { localStorage.setItem(LEVEL_KEYS.seen, JSON.stringify([...a, s])); } catch { /* no storage */ } },   // (task SV1)
};   // (task SV1)

/** (task SV1) does this page play the new first level as a run? (the same question src/story.ts asks) */   // (task SV1)
export const levelRun = (q = new URLSearchParams(location.search)) => q.get('level') === 'city' && q.get('play') !== 'old' && q.get('run') !== '0' && !q.get('beat');   // (task SV1)
/** (task SV1) what Continue goes back to on this page: the name for its row, and the old story's checkpoint (null: the level's own save). A save of the one is nothing to the other */   // (task SV1)
export function savedGame(): { name: string; at: Checkpoint | null } | null {   // (task SV1)
  if (levelRun()) { const s = levelSave.loadVerified(); return s ? { name: FIRST_LEVEL_PROGRESS.names?.[s.at] ?? '', at: null } : null; }   // (task SV1)
  const s = save.loadVerified(); return s ? { name: PLACE[s.at], at: s.at } : null;   // (task SV1)
}   // (task SV1)
/** (task SV1) a change of quality opens the page again: straight back into play, once, with no title between. `ask` before the page goes; `done` as the play is set going */   // (task SV1)
const BACK = 'bellweather.first-level.back';   // (task SV1)
export const straightBack = {   // (task SV1)
  ask() { try { sessionStorage.setItem(BACK, '1'); } catch { /* no storage: the title's Continue */ } },   // (task SV1)
  get asked() { try { return sessionStorage.getItem(BACK) === '1' && levelRun() && !!levelSave.loadVerified(); } catch { return false; } },   // (task SV1)
  done() { try { sessionStorage.removeItem(BACK); } catch { /* no storage */ } },   // (task SV1)
};   // (task SV1)
