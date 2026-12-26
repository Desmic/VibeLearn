// Types only (task SP1): what the parts of the play share. A part takes `$: PlayCtx`; a name that lives in another file is `$.name`, whatever file
// that is. Never `const { riding } = $` and never spread a part: that freezes a variable for good, and it type-checks.
// A member that is not `readonly` has a setter, because another file writes it. All others are read only here.
import type * as T from 'three';
import type { buildWordKind, Props } from '../kit/word-kind';
import type { LetterCreature } from '../kit/letter-creature';
import type { looseLetters } from '../kit/loose-letters';
import type { letterBlocks, Block } from '../kit/letter-blocks';
import type { placeInView, Box, PlaceAsk, Size, Spot } from './play-place';
import type { Ask } from './word-place';
import type { thingWorld, Body } from '../kit/thing-world';
import type { createNgram } from '../kit/ngram';
import type { sparks } from '../kit/holo';
import type { createLensGlide } from '../kit/lens-glide';
import type { PlayProblem, PlaySource } from '../worlds/first-words-play';
import type { quietSigns } from './quiet-signs';
import type { TownThing } from './town-life';   // (task CT1)
import type { PlayOpts } from './play';   // (task SP1)
import type { PlayMaking } from './play-making';   // (task SP1)
import type { Talk } from './talk';   // (task SY1)
import type { PlayRides } from './play-rides';   // (task SP1)
import type { PlayProblems } from './play-problems';   // (task SP1)
import type { PlayLoss, PlayShell } from './play-loss';   // (task SP1)
import type { PlayPage } from './play-page';   // (task SP1)
import type { PlayGuesses } from './play-guesses';   // (task SP1)
import type { PlayResume } from './play-resume';   // (task SP1)
import type { PlayRows } from './play-rows';   // (task SP1)
import type { WayOut } from './way-out'; import type { GapEdge } from './gap-edge';   // (task PB1)

export type Phase = 'all' | 'lost' | 'words';
export interface Member { holder: T.Group; made?: import('../kit/made-look').Made | null; /* (task MW1) */ inner: T.Group; creature: LetterCreature | null; body: Body; base: number; grow: { from: number; to: number; t: number; dur: number } | null;
  /** (task LN1) its size at scale 1, its own place (what flies or floats comes back to it), a slide to a new one as it grows */
  s: Size; face?: number; wings?: T.Object3D[]; place: T.Vector3 | null; slide: { from: T.Vector3; to: T.Vector3 } | null }
export interface Thing { /** (task ST4) how old it was when he last said it anew ("many") */ anew?: number; id: number; word: string; said?: string; /* (task SV1) what would make it again */ kind: string; props: Props; facts: Record<string, number>; members: Member[]; painted: boolean; t: number; gone: boolean; label: string; natures?: string[] /* (task WK1) */ }
/** a place a word is met */
export interface Source { s: PlaySource; done: boolean; obj: T.Object3D | null; at: T.Vector3; word: T.Mesh | null; anim: ((t: number) => void) | null }
/** an open problem on the way */
export interface Problem { p: PlayProblem; solved: boolean; solid: unknown; vis: T.Object3D | null; stopSaid: number; k: number; how: string }
/** the slots of window.__vlPlay the parts call; the run fills them */
export interface PlaySlots {
  onPageCaught: null | ((how: string, word: string) => void); onLost: null | (() => void); onCrossed: null | (() => void); onSealOpen: null | (() => void);
  onSaid: null | ((text: string) => void); onFirstMade: null | ((at: T.Vector3) => void); onMade: null | ((at: T.Vector3, thing: TownThing /* (task CT1) */) => void);
  /** (task CT1) what he did to a thing he had made */
  onActed: null | ((thing: TownThing, act: string) => void);
}

/** what the core gives (city/play.ts) */
export interface PlayCore {
  readonly signs: ReturnType<typeof quietSigns>;
  readonly root: T.Group<T.Object3DEventMap>;
  readonly kinds: ReturnType<typeof buildWordKind>;
  readonly allKnown: Set<string>;
  readonly fillers: Set<string>;
  readonly g: () => number;
  readonly fx: ReturnType<typeof sparks>;
  readonly bounds: [number, number, number, number];
  readonly loose: ReturnType<typeof looseLetters>;
  readonly blocks: ReturnType<typeof letterBlocks>;
  phase: Phase;
  readonly clock: number;
  townT: number;
  readonly things: Thing[];
  readonly hisLine: number;
  sayGen: number;
  shutIn: () => boolean;
  readonly barkedAt: Map<string, number>;
  readonly bark: (s: string, secs?: number) => void;
  readonly town: (lines: string[], at: T.Vector3) => void;
  readonly world: ReturnType<typeof thingWorld>;
  readonly later: (s: number, fn: () => void) => number;
  /** (task SY1) talking to him while he has all his words */
  readonly talk: Talk;
  readonly view: T.PerspectiveCamera;
  readonly viewOff: T.Vector3;
  readonly viewed: boolean;
  readonly tickView: () => void;
  readonly placed: () => boolean;
  readonly sizeAt: (m: Member, k?: number) => Size;
  readonly airy: (p: Props) => boolean;
  readonly spanning: (p: Props) => boolean;
  readonly placeAsk: (but?: Thing, wide?: number) => PlaceAsk;
  readonly takeUp: (A: PlaceAsk, m: Member, p: T.Vector3) => void;
  readonly placeFor: (A: PlaceAsk, s: Size, p: Props, yaw?: number) => ReturnType<typeof placeInView>;
  readonly isGrave: (word: string) => boolean;
  readonly placeWhole: (A: PlaceAsk, s: Size, p: Props, whole?: boolean) => { p: Spot; k: number; };
  readonly noteAt: (word: string, w: { p: Spot; k: number; }) => void;
  readonly settleAt: (m: Member, p: { x: number; y: number; z: number; }) => void;
  readonly makeWay: (m: Member, t: Thing) => void;
  readonly gateBox: () => Box[];
  readonly measure: (obj: T.Object3D) => Size & { cx: number; };
  readonly sideOn: () => number;
  readonly movedAt: WeakMap<Member, number>;
  readonly signFaces: () => { at: T.Vector3; s: Size; }[];
  readonly twin: (b: T.Object3D) => void;
  detail: { start: number; origin: T.Vector3; axis: T.Vector3; thing?: Thing; letters?: Block[]; answered?: boolean; close?: { n: T.Vector3; D: number; at: number; far?: number } | null; near?: { i: number; ran: number; best: number; to: { n: T.Vector3; D: number; at: number; far?: number } | null } /* (task QM1, CM2's one move) */; lens?: T.Vector3; from?: [number, number]; pick?: { i: number; best: number; side: [number, number]; ran: number; since: number; p: T.Vector3 } } | null;
  readonly glide: ReturnType<typeof createLensGlide>;
  readonly MAKING: { arrive: number /* (task QM1, CM2's one move) */; answer: number; end: number; into: number; across: number; back: number; over: number; rate: number; letters: number; lettersEnd: number; };
  readonly intoNear: (t: Thing) => void;
  readonly clearLens: (cam: T.Vector3 | null, near?: number) => void;
  readonly regained: boolean;
  madeCount: number;
  readonly freeT: number;
  madeAt: number;
  readonly nextColour: () => string;
  readonly dropLetters: (text: string, then?: () => void) => void;
  newest: { bs: Block[]; at: number; ask?: Ask } | null;
  sight: { bs: Block[]; at: number; ask?: Ask } | null;
  readonly nv: T.Vector3;
  readonly nu: T.Vector3;
  readonly met: Set<string>;
  readonly borrowed: Map<string, number>;
  readonly metCount: Map<string, number>;
  readonly engine: ReturnType<typeof createNgram>;
  readonly canUse: (w: string) => boolean;
  readonly params: URLSearchParams;
  readonly api: PlaySlots;
  readonly hushed: boolean;
  readonly o: PlayOpts;
  readonly fill: (s: string, k: Record<string, string>) => string;
}

/** (task PB1) what the way out does about a wrong word, a wait and a wander; the end of the ground */
export interface PlayWay { readonly way: WayOut; readonly edge: GapEdge }   // (task PB1)

/** everything, whatever file it lives in: `$.name` */
export interface PlayCtx extends PlayCore, PlayMaking, PlayRides, PlayProblems, PlayLoss, PlayShell, PlayPage, PlayGuesses, PlayResume, PlayRows, PlayWay {}   // (task PB1)
