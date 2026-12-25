import * as T from 'three';
import { placeDrain, type Keep } from '../kit/place-drain';
import { EMPTIED as E } from '../worlds/first-words-emptied';
import { PIECE_TRAP } from '../worlds/first-words-pieces';
import { WAY_OUT } from '../worlds/first-words-way-out';
import { tickHum } from './loss-sounds';

// (task ST2, the whole file) The court stands emptied from the moment Mira goes until his words come back: worlds/first-words-emptied.ts says how much, this says where
// things stand now. It reads the run and the play as they are, so a later start or a resumed game finds the place as it should be. It changes nothing in the play.

type Win = { __vlRun?: { phase: string; step: string | null }; __vlSceneDepth?: () => T.Texture | null; __vlDrain?: unknown; __vlScape?: { floor(k: number): void; trim(k: number): void } | null;
  __vlPlay?: { phase: string; regained: boolean; trap?: { state: string }; problems: { id: string; solved: boolean }[]; page: { ground: number[] | null }; things: { at: number[] }[]; blocks: [string, number, number, number][] } };
type Place = keyof typeof E.waves;
const DARK = WAY_OUT.dark.glint, ORDER: Place[] = ['shell', 'dark', 'door', 'gap'];
/** the step from which it is empty, and those after it */
const AFTER = ['fall', 'gone', 'loss', 'old', 'after', 'free'];

export function buildCourtEmptied(o: { scene: T.Object3D; zip: () => T.Vector3; ground: () => number }) {
  const W = window as unknown as Win, R = PIECE_TRAP, thin = new T.Vector3(R.centre[0] + Math.cos(R.seam) * R.radius, 0, R.centre[1] + Math.sin(R.seam) * R.radius);
  const wave: Record<Place, number> = { shell: 0, dark: 0, door: 0, gap: 0 }; let k = 0, first = true, camera: T.Camera | null = null, mira: T.Object3D | null = null, quiet = E.quiet.start, held = false, shutIn = false;
  const at = new T.Vector3(), size = new T.Vector3(), box = new T.Box3();
  placeDrain.depth = () => W.__vlSceneDepth?.() ?? null;
  const api = {
    /** how quiet the court is now, for the run */ get quiet() { return quiet; }, get k() { return k; }, waves: wave, /** where the shell is thin */ thin, data: E, draw: placeDrain,
    tick(dt: number) {
      const run = W.__vlRun, play = W.__vlPlay; if (!run || !play) return;
      const scene = run.phase === 'scene', on = !play.regained && play.phase !== 'all' /* (D2-04: a start past the loss never lost them) */ && (run.phase === 'after' || (scene && AFTER.includes(run.step ?? ''))), open = (p: Place) => p === 'shell' ? play.trap?.state === 'open' || play.trap?.state === 'opening' : !!play.problems.find(q => q.id === p)?.solved;
      let last: 'start' | Place = 'start'; for (const p of ORDER) if (run.phase === 'after' && open(p)) last = p; quiet = E.quiet[last];
      const to = on ? E.gone[last] : 0, was = k; k = first && run.phase === 'after' ? to : k + T.MathUtils.clamp(to - k, -dt / 4, dt / E.secs); if (k > 0 || was > 0) first = false;
      // the place's own sounds leave and come back in their order (a floor under the run's quiet, let go of when his words are back)
      const hush = on && !scene; if (hush || held) W.__vlScape?.floor(hush ? quiet : 0); held = hush;
      const shut = hush && play.trap?.state === 'closed'; if (shut !== shutIn) { shutIn = shut; W.__vlScape?.trim(shut ? E.air : 1); }
      placeDrain.k = k; tickHum(dt, on && !scene && play.trap?.state === 'closed' ? thin : null, o.zip(), camera);
      if (k <= .001) return; camera ??= (window as unknown as { __vlDebug?: { camera: T.Camera } }).__vlDebug?.camera ?? null; placeDrain.camera = camera;
      const g = o.ground(), z = o.zip(), L: Keep[] = [{ x: z.x, y: z.y + E.zip.up, z: z.z, r: E.zip.r, soft: E.zip.soft }, { x: E.far.at[0], y: E.far.at[1], z: E.far.at[2], r: E.far.r, soft: E.far.soft }];
      for (const p of ORDER) { wave[p] = open(p) && run.phase === 'after' ? Math.min(1, wave[p] + dt / E.waveSecs) : 0; if (wave[p] > 0) { const V = E.waves[p], u = 1 - (1 - wave[p]) ** 2; L.push({ x: V.at[0], y: g + .8, z: V.at[1], r: V.r * u, soft: E.waveSoft * u + .01 }); } }
      if (!wave.shell && play.trap?.state === 'closed') L.push({ x: thin.x, y: g + 1.1, z: thin.z, r: E.thin.r, soft: E.thin.soft, through: true });
      if (scene) { mira ??= o.scene.getObjectByName('Mira') ?? null; if (mira?.visible) L.push({ x: mira.position.x, y: mira.position.y + E.mira.up, z: mira.position.z, r: E.mira.r, soft: E.mira.soft }); }
      if (play.page.ground) { const p = play.page.ground; L.push({ x: p[0], y: p[1], z: p[2], ...E.page }); }
      if (play.trap?.state !== 'closed' && !open('dark')) L.push({ x: DARK.at[0], y: g + DARK.at[1], z: DARK.at[2], r: DARK.wide * 1.3, soft: 1.4, through: true });   // the door's light, a long way into the dark
      // what he says stands in its own colour: the letters as one, then the things, the newest first
      const B = play.blocks; if (B.length) { box.makeEmpty(); for (const b of B.slice(-12)) box.expandByPoint(at.set(b[1], b[2], b[3])); box.getCenter(at); L.push({ x: at.x, y: at.y, z: at.z, r: box.getSize(size).length() / 2 + .3, soft: .3 }); }
      for (const t of [...play.things].reverse()) { if (L.length >= 14) break; L.push({ x: t.at[0], y: t.at[1] + .3, z: t.at[2], ...E.thing }); }
      placeDrain.keep(L);
    },
  };
  W.__vlDrain = api; return api;
}
