import * as T from 'three';
import type { Body, ThingWorld } from '../../kit/thing-world';
import type { JoinRead } from '../../kit/joins';
import type { JoinLook } from '../../worlds/first-words-joins';
import type { LooseLetters } from '../../kit/loose-letters';
import type { Block } from '../../kit/letter-blocks';

// (task JN1) What a deed (one file each beside this one) is given and what it gives back. A deed is something a joined thing does to
// the world by itself: rings until it is answered, hatches, swallows the dark. It is stepped with the game's own clock, and ends
// by itself, or with its thing.
export interface JoinMember { holder: T.Group; inner: T.Group; creature: unknown; body: Body; base: number; grow: { from: number; to: number; t: number; dur: number } | null; s: { r: number; lo: number; hi: number }; place: T.Vector3 | null }
export interface JoinThing { id: number; word: string; kind: string; props: Record<string, number>; facts: Record<string, number>; members: JoinMember[]; painted: boolean; t: number; gone: boolean; label: string; /** its words' own natures, where the play notes them */ natures?: string[] }
export interface JoinProblem { p: { id: string; at: [number, number, number]; reach: number; block: [number, number, number, number]; answers: { how: string; when: Record<string, number>; line: string }[] }; solved: boolean; vis: T.Object3D | null; how: string }
export interface JoinBody { obj: T.Object3D; creature: unknown; radius: number; height: number; kind: string; props: Record<string, number>; base: number }
export interface MadeMods { scale: number; colour: string | null; count: number; glow: number; float: boolean; long: boolean; tiny: boolean }
/** the play, as the joins see it (methods, so the play's own types fit) */
export interface JoinHost {
  root: T.Object3D; camera(): T.Camera; zip(): T.Vector3; zipYaw(): number; ground(): number; walkable(x: number, z: number): boolean; phase(): string;
  /** nothing may take the lens or his body now */ busy(): boolean; riding(): boolean; /** his bridges are laid for him, and he walks them on his own feet (the rides' own work) */ laysBridges(): boolean;
  things(): JoinThing[]; /** neither carrying him nor holding the page */ free(t: JoinThing): boolean;
  /** one body of a word, as the play makes it */ body(word: string, words: string[], mods: MadeMods): JoinBody;
  addThing(word: string, kind: string, props: Record<string, number>, facts: Record<string, number>, painted: boolean, label: string): JoinThing;
  member(t: JoinThing, obj: T.Object3D, creature: any, at: T.Vector3, size: { radius: number; height: number }, base: number, yaw?: number, drop?: number, own?: { r: number; lo: number; hi: number; cx: number }): JoinMember;
  measure(o: T.Object3D): { r: number; lo: number; hi: number; cx: number }; spot(r: number): T.Vector3; sideOn(): number;
  placed(): boolean; placeAsk(but?: JoinThing): any; placeFor(A: any, s: { r: number; lo: number; hi: number }, p: Record<string, number>): any; settleAt(m: JoinMember, p: { x: number; y: number; z: number }): void; takeUp(A: any, m: JoinMember, p: T.Vector3): void; makeWay(m: JoinMember, t: JoinThing): void;
  made(t: JoinThing, at: T.Vector3): void; unmake(t: JoinThing, toLetters: boolean): void; modeOf(t: JoinThing): Body['mode']; actOn(t: JoinThing, a: 'bigger' | 'many' | 'smaller'): void; startRide(t: JoinThing, path?: (k: number) => T.Vector3, secs?: number): void;
  compile(obj: T.Object3D, word: string): void; bark(s: string, secs?: number): void; burst(at: T.Vector3, n: number, size: number, colour: string): void;
  world: ThingWorld; loose: LooseLetters; blocks: { readonly blocks: Block[]; lay(bs: Block[], places: T.Vector3[]): void };
  problems(): JoinProblem[]; /** a place that can be answered now */ open(P: JoinProblem): boolean; door(): T.Group | null; solve(P: JoinProblem, how: string, t: JoinThing, line: string): void;
  /** where he lands beyond the gap */ far(): T.Vector3;
}
export interface Joined { /** which listed thing it is */ word: string; t: JoinThing; J: JoinRead<JoinLook>; phase: number; age: number; /** what waits until its deed is done */ asks: (() => void)[]; deeds: { verb: string; run: Running }[]; /** its deed is done: what it has only now is counted, and it is asked */ done(): void; settled: boolean; line: string; /** a place was answered by it, however that came about */ solved?(place: string): void }
export interface Kit {
  h: JoinHost; /** a small jump of what somebody made, whatever holds it up */ hop(m: JoinMember, high?: number): void;
  /** the others he has made that a deed may touch: never one that stands still for good (`apart`) */ others(t: JoinThing): JoinThing[];
  /** the parts, once, as a look of their own */ look(name: string): T.Object3D; limb(m: JoinMember, name: string): T.Object3D | null;
  /** bits thrown out that fall and are gone */ bits(at: T.Vector3, n: number, colours: string[], size: number, speed?: number): void;
  /** a soft light that opens and goes */ glow(at: T.Vector3, colour: string, size: number, secs: number): void;
  /** his eyes; null lets go of them, and only if a deed holds them */ look3(w: T.Vector3 | null): void;
  /** a member a deed had for itself moves again as its thing does (at the loss it does not: the play is putting it aside) */ letGo(m: JoinMember, t: JoinThing): void;
  /** later, by the game's own clock (ms): it stands still when the game does */ wait(run: () => void, ms: number): void;
}
/** true: it is over */
export interface Running { tick(dt: number): boolean | void; /** its thing is gone, or stopped by the loss: whatever it put into the world by itself goes too, and whatever it held, hid or shrank is as it was. Not called when `tick` said it was over */ end?(): void }
/** `after`: the thing's later properties come with it (its asking waits). `holds`: it is not itself before this is done, so no place is asked about it until then. `says`: it says the thing's line itself */
export interface Deed { (k: Kit, q: Joined, w: Record<string, number | string>): Running; after?: boolean; holds?: boolean; says?: boolean }
export const ease = (k: number) => { const u = Math.max(0, Math.min(1, k)); return u * u * (3 - 2 * u); };
export const back = (k: number) => { const u = Math.max(0, Math.min(1, k)) - 1; return 1 + 2.7 * u * u * u + 1.7 * u * u; };
export const topOf = (m: JoinMember) => m.holder.position.y + m.s.hi * m.holder.scale.x;
/** a word that only stands there (an illness, a death: the play marks it still). Nothing joined hops it, climbs it, swallows it, breaks it or falls on it, and beside it nothing jokes */
export const apart = (t: JoinThing) => !!t.natures?.includes('still');
export const flat = (a: T.Vector3, b: T.Vector3) => Math.hypot(a.x - b.x, a.z - b.z);
/** the way he faces */
export const facing = (yaw: number) => new T.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
