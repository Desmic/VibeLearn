// Types only (task SP1): what the parts of the first level's run share. A part takes `$: RunCtx`; a name that lives in another file is
// `$.name`, whatever file that is. Never `const { phase } = $` and never spread a part: that freezes a variable for good, and it
// type-checks. A member that is not `readonly` has a setter, because another file writes it.
import type * as T from 'three';
import type { FIRST_RUN } from '../worlds/first-words-run';
import type { CourtWarden } from '../warden-figure';
import type { CourtScene } from '../court-scene';
import type { RunWarden } from './warden';   // (task SP1)
import type { RunGate } from './gate';   // (task SP1)
import type { RunReturn } from './return';   // (task SP1)
import type { RunEarly } from './early';   // (task SP1)
import type { RunMorning } from './morning';   // (task SP1)
import type { RunResume } from './resume';   // (task SV1)
import type { RunWall } from './wall-way';   // (task RD1)

export type V3 = [number, number, number];
import type { TownLife } from '../city/town-life';   // (task CT1)
export interface FirstRunOpts { /** (task CT1) the baker and the child with the net */ more?: () => { id: string; p: unknown }[];
  scene: T.Scene; camera: T.Camera; host: HTMLElement;
  zip: () => T.Vector3; zipYaw: () => number; teleport: (x: number, z: number, yaw: number) => void; walkable: (x: number, z: number) => boolean;
  /** a line of the story's script (the story's bark: id, line, seconds, tone); returns how long it is voiced */
  bark: (id: string, at: string, sec?: number, tone?: string) => number;
  anchor: (name: string, at: (() => T.Vector3 | null) | null) => void;
  clearGoal: () => void; quietAll: () => void;
  /** the painted town's cues (painted-life.ts root.userData: alarm, hush) and its people */
  life: () => Record<string, unknown> | undefined; folk: T.Object3D[];
  mira: T.Object3D | null; warden: CourtWarden | null;
  feel: (name: string | null, secs?: number) => void; zipLook?: (w: T.Vector3 | null) => void; zipVoice?: (taken: boolean) => void;
  music?: { hold?: (level: number, secs: number) => void };
  /** (task WO1) a pulse of light through his ring */
  zipPulse?: (k: number) => void;
  /** (task RD1) the one stick (x right, y forward), less motion wanted, compile what is named before it is first seen */
  input?: () => { x: number; y: number }; reduced?: () => boolean; warm?: (names: string[]) => void;
  isle: { landing: T.Vector3; gateAt: T.Vector3; cameraBlockers: T.Object3D[] }; enterIsland: (b: T.Object3D[]) => void; /** (task ST4) */ leaveIsland?: () => void; /** (task ST4) */ setGround?: (y: number) => void;
}
export type Shot = { pos: T.Vector3; look: T.Vector3; cut: number; rate: number; raw: true; shake: number };

/** what the core gives (first-run.ts) */
export interface RunCore {
  readonly F: typeof FIRST_RUN;
  readonly S: (typeof FIRST_RUN)['stage'];
  readonly H: number;
  readonly W: CourtWarden | null;
  readonly wAt: T.Vector3;
  readonly wHead: T.Vector3;
  readonly court: () => CourtScene | null;
  readonly play: () => { phase: string; things: unknown[]; lose(): void; onPageCaught: unknown; onCrossed: unknown; onSealOpen: unknown; openLine(): void; settle(away: T.Vector3): void; settleTick(dt: number): void; } | null;
  readonly dream: () => { line: { isOpen: boolean; text: string; open(): void; close(sent?: boolean): void; setText(t: string): void; }; } | null;
  typed: string;
  phase: 'off' | 'play' | 'scene' | 'after' | 'gate' | 'end';
  readonly t: number;
  cut: number;
  readonly tmp: T.Vector3;
  readonly tmp2: T.Vector3;
  readonly toW: T.Vector3;
  readonly side: T.Vector3;
  readonly later: (s: number, fn: () => void) => number;
  readonly state: { hold: boolean; still: number; white: number; drain: number; quiet: number; keep: T.Object3D[]; after: string[] | null; gaze: T.Vector3 | null; follow: number; };
  drainTo: number;
  quietTo: number;
  quietRate: number;
  readonly setLens: (deg: number | null) => void;
  readonly sayCanvas: (on: boolean) => void;
  readonly veilTo: number;
  readonly setVeil: (to: number, secs: number, colour?: string) => void;
  readonly express: (n: string | null, s?: number) => void | undefined;
  faceUntil: number;
  readonly near: { on: boolean; pending: boolean; held: boolean; since: number; az: number; face: number; lens: number; eyeH: number; t0: number; d0: number; d1: number; drift: boolean; from: T.Vector3; secs: number; toward: T.Vector3; bg: T.Vector3 | null; pos: T.Vector3; look: T.Vector3; info: Record<string, unknown> | null; };
  readonly nearShot: (toward: T.Vector3, secs: number, bg?: T.Vector3 | null) => void;
  quietSkip: boolean;
  voiceAt: number;
  readonly clearOf: (lens: T.Vector3 | null, within?: number) => void | undefined;
  readonly o: FirstRunOpts;
  /** (task CT1) the town's life; null until the run starts */
  readonly townLife: TownLife | null;
}

/** everything, whatever file it lives in: `$.name` */
export interface RunCtx extends RunCore, RunWarden, RunGate, RunReturn, RunEarly, RunMorning, RunWall /* (task RD1) */, RunResume /* (task SV1) */ {}
