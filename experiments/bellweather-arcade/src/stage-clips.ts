import * as T from 'three';
import { loadZipV3 } from './zip/zip-v3';
import { buildRealPerson, type RealPerson } from './people/real-people';
import { allClips } from './people/clip-library';
import { loadBakedClips } from './zip-rig';
import { loaderFor } from './kit/kit';

// The clip stage (task AN1, `?stage=clips` on the court: court-scene.ts starts it). Zip, Mira and the old man of the glass
// flowers stand side by side on the court and act any clip of the shared library by name, each through their own body's
// path (Zip v3's A-pose turn and motion layers; the people's body-motion), so every clip can be filmed on all three:
//   window.__vlStage.play('KneelFix')           loop it on all three
//   window.__vlStage.pose('KneelFix', .5)       hold it at half way (for contact sheets)
//   window.__vlStage.stand()                    back to standing
// `stageView=rad` swings the lens round the row (0: in front); `stageAt=x,z` and `stageFace=rad` place the row (default: the open ground at the court's south side, facing north);
// `stageWho=warden`: the Warden alone (his raw model and materials, public/characters/warden-clips.json, upper body).

export interface ClipStage {
  readonly names: string[];
  readonly ready: boolean;
  /** where the row stands and the lens to film it from (world) */
  readonly centre: T.Vector3; readonly lens: T.Vector3; readonly aim: T.Vector3;
  play(name: string, speed?: number): void;
  pose(name: string, u: number): void;
  stand(): void;
  /** Zip's reactions (zip-v3.ts ZIP_V3_REACT: flinch, start), and Mira's dome (people-acting.ts, on the spell clips) */
  react(name: string): void;
  tick(dt: number, reduced: boolean): void;
}

export function buildClipStage(scene: T.Scene, coreClips: T.AnimationClip[]): ClipStage {
  const q = new URLSearchParams(location.search);
  const at = (q.get('stageAt') ?? '0.6,9.2').split(',').map(Number), face = +(q.get('stageFace') ?? '0');
  const centre = new T.Vector3(at[0], .13, at[1]);
  const front = new T.Vector3(-Math.sin(face), 0, -Math.cos(face)), side = new T.Vector3(front.z, 0, -front.x);
  const view = +(q.get('stageView') ?? '0'), toLens = front.clone().applyAxisAngle(new T.Vector3(0, 1, 0), view);
  const lens = centre.clone().addScaledVector(toLens, +(q.get('stageLens') ?? '3.4')).setY(1.05), aim = centre.clone().setY(.82);
  const root = new T.Group(); root.name = 'clip-stage'; scene.add(root);
  const people: RealPerson[] = [];
  let zip: Awaited<ReturnType<typeof loadZipV3>> = null, names: string[] = [], ready = false;
  // the Warden: his own mixer over his file's bones (no hips: his robe stands where it is)
  const warden = q.get('stageWho') === 'warden';
  let wMixer: T.AnimationMixer | null = null, wClips: T.AnimationClip[] = [], wAct: T.AnimationAction | null = null;
  if (warden) {
    Promise.all([loaderFor().loadAsync('/characters/warden.glb'), loadBakedClips('/characters/warden-clips.json')]).then(([g, clips]) => {
      const w = g.scene; w.position.copy(centre); w.rotation.y = face + Math.PI; root.add(w);
      const box = new T.Box3().setFromObject(w), hgt = box.max.y - box.min.y;
      lens.copy(centre).addScaledVector(front, hgt * 1.25).setY(centre.y + hgt * .62); aim.copy(centre).setY(centre.y + hgt * .6);
      wMixer = new T.AnimationMixer(w); wClips = clips; names = clips.map(c => c.name); ready = true;
    });
  } else {
    const mira = buildRealPerson('mira', coreClips, 3), elder = buildRealPerson('elder', coreClips, 5);
    // left to right as the lens sees them: Mira, Zip, the old man
    for (const [p, s] of [[mira, 1.05], [elder, -1.05]] as const) { p.root.position.copy(centre).addScaledVector(side, s); p.root.rotation.y = face; root.add(p.root); people.push(p); }
    loadZipV3().then(z => { zip = z; if (!z) return; z.root.position.copy(centre); z.root.rotation.y = face; root.add(z.root); z.useClips(coreClips); });
    allClips().then(list => { names = [...new Set(list.map(c => c.name))]; ready = true; });
  }
  const wPlay = (name: string | null, speed: number, u = 0) => {
    if (!wMixer) return; wAct?.stop(); wAct = null; const c = name ? wClips.find(x => x.name === name) : null; if (!c) return;
    wAct = wMixer.clipAction(c); wAct.reset(); wAct.timeScale = speed; wAct.play(); wAct.time = u * c.duration;
  };
  const each = (f: (o: { p?: RealPerson; z?: NonNullable<typeof zip> }) => void) => { for (const p of people) f({ p }); if (zip) f({ z: zip }); };
  const api: ClipStage = {
    get names() { return names; }, get ready() { return warden ? ready : ready && !!zip && people.every(p => p.ready); },
    centre, lens, aim,
    play(name, speed = 1) { wPlay(name, speed); each(({ p, z }) => { p?.play(name, { loop: true, speed, blend: .25 }); z?.v3.act(name, { loop: true, speed, blend: .25 }); }); },
    pose(name, u) { wPlay(name, 0, u); each(({ p, z }) => { p?.play(null); z?.v3.act(null); p?.play(name, { loop: true, speed: 0, from: u, blend: .02 }); z?.v3.act(name, { loop: true, speed: 0, from: u, blend: .02 }); }); },
    stand() { wPlay(null, 1); each(({ p, z }) => { p?.play(null); z?.v3.act(null); }); },
    react(name) {
      if (name === 'dome') { for (const p of people) if (p.who === 'mira') { p.motion('dome'); setTimeout(() => p.motion(null), 4000); } return; }
      zip?.v3.react(name);
    },
    tick(dt, reduced) {
      for (const p of people) p.update(dt, 0, reduced);
      zip?.update(dt, 0, reduced);
      wMixer?.update(reduced ? 0 : dt);
    },
  };
  (window as any).__vlStage = api;
  return api;
}
