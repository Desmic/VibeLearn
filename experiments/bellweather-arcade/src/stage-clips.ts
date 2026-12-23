import * as T from 'three';
import { loadZipV3 } from './zip/zip-v3';
import { loadZipV4 } from './zip/zip-v4'; import { loadZipV5 } from './zip/zip-v5';   // (task ZM1)
import { buildRealPerson, TOWN_WHO, type RealPerson } from './people/real-people';
import { allClips } from './people/clip-library';
import { loadBakedClips } from './zip-rig';
import { buildCourtWarden, type CourtWarden } from './warden-figure';
import { loaderFor } from './kit/kit';
import { createVoice, type Voice } from './kit/voice';
import { setFaceCues } from './kit/face-rig';
import { FIRST_WORDS_CAST, FIRST_WORDS_SPOKEN, FIRST_WORDS_DIRECTION } from './worlds/first-words-voice';

// The clip stage (task AN1, `?stage=clips` on the court: court-scene.ts starts it). Zip, Mira and the old man of the glass
// flowers stand side by side on the court and act any clip of the shared library by name, each through their own body's
// path (Zip v3's A-pose turn and motion layers; the people's body-motion), so every clip can be filmed on all three:
//   window.__vlStage.play('KneelFix')           loop it on all three
//   window.__vlStage.pose('KneelFix', .5)       hold it at half way (for contact sheets)
//   window.__vlStage.stand()                    back to standing
// `stageView=rad` swings the lens round the row (0: in front); `stageAt=x,z` and `stageFace=rad` place the row (default: the open ground at the court's south side, facing north);
// `stageWho=town` (task PM2): the town's five in a row (baker, gardener, tuner, weaver, kite-rider), no Zip;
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
  /** (task AN2) a voiced line said by one of the row (Mira, Zip, Elder) through the guide, so the face's cue and the
   *  recorded mouth play as in the game; seconds it lasts (0: no clip) */
  say(who: string, text: string): number;
  /** (task AN2) where a speaker's eyes are (world), for a lens on the face */
  face(who: string): T.Vector3 | null;
  /** (task AN2, probes) Zip's head shapes now (name -> weight, the non-zero ones) */
  zipShapes(): Record<string, number>;
  /** (task AN2) Zip's expression (zip-expressions.ts), held */
  express(name: string | null): void;
  tick(dt: number, reduced: boolean): void;
}

export function buildClipStage(scene: T.Scene, coreClips: T.AnimationClip[]): ClipStage {
  const q = new URLSearchParams(location.search);
  const at = (q.get('stageAt') ?? '0.6,9.2').split(',').map(Number), face = +(q.get('stageFace') ?? '0');
  const centre = new T.Vector3(at[0], .13, at[1]);
  const front = new T.Vector3(-Math.sin(face), 0, -Math.cos(face)), side = new T.Vector3(front.z, 0, -front.x);
  const view = +(q.get('stageView') ?? '0'), toLens = front.clone().applyAxisAngle(new T.Vector3(0, 1, 0), view);
  const town = q.get('stageWho') === 'town';
  const lens = centre.clone().addScaledVector(toLens, +(q.get('stageLens') ?? (town ? '5.2' : '3.4'))).setY(1.05), aim = centre.clone().setY(.85);
  const root = new T.Group(); root.name = 'clip-stage'; scene.add(root);
  const people: RealPerson[] = [];
  let zip: Awaited<ReturnType<typeof loadZipV3>> = null, names: string[] = [], ready = false;
  // the Warden: his own mixer over his file's bones (no hips: his robe stands where it is)
  const warden = q.get('stageWho') === 'warden';
  // (task AN2) `stageWho=figure` adds the Warden as he comes to the court (warden-figure.ts: his clips, acting and jaw),
  // behind the row, facing the lens: his lines' mouths are filmed on him
  let fig: CourtWarden | null = null;
  if (q.get('stageWho') === 'figure') { fig = buildCourtWarden(); fig.root.position.copy(centre).addScaledVector(front, -3.2); fig.root.rotation.y = Math.atan2(front.x, front.z); fig.show(1, true); fig.act(.3, .6); root.add(fig.root); }
  let wMixer: T.AnimationMixer | null = null, wClips: T.AnimationClip[] = [], wAct: T.AnimationAction | null = null;
  if (warden) {
    Promise.all([loaderFor().loadAsync('/characters/warden.glb'), loadBakedClips('/characters/warden-clips.json')]).then(([g, clips]) => {
      const w = g.scene; w.position.copy(centre); w.rotation.y = face + Math.PI; root.add(w);
      const box = new T.Box3().setFromObject(w), hgt = box.max.y - box.min.y;
      lens.copy(centre).addScaledVector(front, hgt * 1.25).setY(centre.y + hgt * .62); aim.copy(centre).setY(centre.y + hgt * .6);
      wMixer = new T.AnimationMixer(w); wClips = clips; names = clips.map(c => c.name); ready = true;
    });
  } else if (town) {
    TOWN_WHO.forEach((w, i) => { const p = buildRealPerson(w, coreClips, 11 + i); p.root.position.copy(centre).addScaledVector(side, (i - 2) * -.95); p.root.rotation.y = face; root.add(p.root); people.push(p); });
    allClips().then(list => { names = [...new Set(list.map(c => c.name))]; ready = true; });
  } else {
    // (task AN3) `stageWho=cmu`: a young adult of the town, Zip and the child (the recorded pieces on a grown body and a small one)
    const cmu = q.get('stageWho') === 'cmu';
    const mira = buildRealPerson(cmu ? 'braid' : 'mira', coreClips, 3), elder = buildRealPerson(cmu ? 'child' : 'elder', coreClips, 5);
    // left to right as the lens sees them: Mira, Zip, the old man
    for (const [p, s] of [[mira, 1.05], [elder, -1.05]] as const) { p.root.position.copy(centre).addScaledVector(side, s); p.root.rotation.y = face; root.add(p.root); people.push(p); }
    (q.get('zip') === 'v3' ? loadZipV3() : q.get('zip') === 'v4' ? loadZipV4() : loadZipV5()).then(z => { zip = z; if (!z) return; z.root.position.copy(centre); z.root.rotation.y = face; root.add(z.root); z.useClips(coreClips); });   // (task ZM1)
    allClips().then(list => { names = [...new Set(list.map(c => c.name))]; ready = true; });
  }
  const wPlay = (name: string | null, speed: number, u = 0) => {
    if (!wMixer) return; wAct?.stop(); wAct = null; const c = name ? wClips.find(x => x.name === name) : null; if (!c) return;
    wAct = wMixer.clipAction(c); wAct.reset(); wAct.timeScale = speed; wAct.play(); wAct.time = u * c.duration;
  };
  // (task AN2) a voice of the stage's own when the story is off (the game's guide makes one otherwise)
  let voice: Voice | null = null;
  const ownVoice = (): Voice => {
    if (voice) return voice;
    const w = window as any; if (w.__vlVoice) return (voice = w.__vlVoice as Voice);
    const ctx = new AudioContext(), master = ctx.createGain(); master.connect(ctx.destination);
    const v = createVoice(FIRST_WORDS_CAST, { base: '/voice/', audio: () => ({ ctx, master }), spoken: FIRST_WORDS_SPOKEN, direction: FIRST_WORDS_DIRECTION });
    setFaceCues(who => ({ talk: v.level(who), feel: null, mouth: v.mouth(who) }));
    w.__vlVoice = v; w.__vlAudio = () => ({ ctx, master }); return (voice = v);
  };
  if (q.get('stageVoice') === '1') ownVoice();
  const each = (f: (o: { p?: RealPerson; z?: NonNullable<typeof zip> }) => void) => { for (const p of people) f({ p }); if (zip) f({ z: zip }); };
  const api: ClipStage = {
    get names() { return names; }, get ready() { return warden ? ready : ready && (town || !!zip) && people.every(p => p.ready); },
    centre, lens, aim,
    play(name, speed = 1) { wPlay(name, speed); each(({ p, z }) => { p?.play(name, { loop: true, speed, blend: .25 }); z?.v3.act(name, { loop: true, speed, blend: .25 }); }); },
    pose(name, u) { wPlay(name, 0, u); each(({ p, z }) => { p?.play(null); z?.v3.act(null); p?.play(name, { loop: true, speed: 0, from: u, blend: .02 }); z?.v3.act(name, { loop: true, speed: 0, from: u, blend: .02 }); }); },
    stand() { wPlay(null, 1); each(({ p, z }) => { p?.play(null); z?.v3.act(null); }); },
    react(name) {
      if (name === 'dome') { for (const p of people) if (p.who === 'mira') { p.motion('dome'); setTimeout(() => p.motion(null), 4000); } return; }
      zip?.v3.react(name);
    },
    say(who, text) {
      const G = (window as any).__vlGuide, at = api.face(who) ?? centre;
      for (const p of people) p.speaker = (p.who === 'mira' ? 'Mira' : 'Elder') === who ? who : null;
      if (G?.speakAt) return G.speakAt(who, text, at);
      // the stage runs without the story (story=0: no guide): its own voice, and the faces' cue from it
      const v = ownVoice(); if (!v.has(who, text)) return 0;
      void v.play(who, text); const d = v.duration(who, text); if (who === 'Warden') fig?.speak(d); return d;
    },
    face(who) {
      if (who === 'Warden') return fig ? fig.head.getWorldPosition(new T.Vector3()) : null;
      if (who === 'Zip') return zip ? zip.bones.Head.getWorldPosition(new T.Vector3()).add(new T.Vector3(0, .04, 0)) : null;
      const p = people.find(x => (x.who === 'mira' ? 'Mira' : 'Elder') === who); return p ? p.eyesAt(new T.Vector3()) : null;
    },
    express(name) { zip?.v3.express(name); },
    zipShapes() {
      const out: Record<string, number> = {};
      zip?.root.traverse(o => { const m = o as T.Mesh; if (m.name !== 'ZipHead' || !m.morphTargetDictionary) return; for (const [n, i] of Object.entries(m.morphTargetDictionary)) { const v = m.morphTargetInfluences![i]; if (v > .01) out[n] = +v.toFixed(2); } });
      return out;
    },
    tick(dt, reduced) {
      // (task AN2) Zip's mouth from his playing line (main.ts does the same for the player's Zip)
      zip?.v3.mouth((window as any).__vlVoice?.mouth('Zip') ?? null);
      for (const p of people) p.update(dt, 0, reduced);
      if (fig) { fig.mouth((window as any).__vlVoice?.mouth('Warden') ?? null); fig.tick(dt); }
      zip?.update(dt, 0, reduced);
      wMixer?.update(reduced ? 0 : dt);
    },
  };
  (window as any).__vlStage = api;
  return api;
}
