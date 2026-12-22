import type * as T from 'three';

// A thing that reads as `o` does except for what `own` names, to ask the renderer for the programs `o` would need with another material,
// without its children, and so on (task LD1). What is written to the stand-in stays on the stand-in. Game-agnostic.
// (task FZ1-D5: V8 gives an object that becomes another's prototype a hidden class of its own, which could slow every later walk of the
// scene. A Proxy that only reads `o` was tried in its place, three runs each side by side: script time a drawn frame 8.8 to 9.5 ms against 9.0
// to 11.7 in the film, 10.9 to 13.9 against 11.3 to 13.8 in play. The two overlap, so the plain form stays.)
export function standIn<O extends T.Object3D>(o: O, own: Record<PropertyKey, unknown> = {}): O {
  const s = Object.create(o) as Record<PropertyKey, unknown>; for (const k of Reflect.ownKeys(own)) Object.defineProperty(s, k, { value: own[k as string], writable: true, configurable: true }); return s as unknown as O;
}
