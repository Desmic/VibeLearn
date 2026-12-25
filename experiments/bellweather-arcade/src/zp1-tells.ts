// (task ZP1) stands in for src/level.ts (task SP1) in the build copy
const ears = new Map<string, ((x: any) => void)[]>();
export const on = (n: string, f: (x: any) => void) => { ears.set(n, [...(ears.get(n) ?? []), f]); };
export const tell = (n: string, x: any = {}) => { for (const f of ears.get(n) ?? []) f(x); };
