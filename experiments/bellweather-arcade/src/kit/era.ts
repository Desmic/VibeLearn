// An era switch for a world's whole dressing (task W: Bellweather in the year 4000, a town where speech compiles into
// matter). A game supplies what its new era changes as data; `era=0` in the address gives the old dressing everywhere,
// so the two can be compared in one reload (as `look=0` does for the finish). Anything else (the default): the new.

/** the new era unless the address says `era=0` */
export function eraIsNew(search?: URLSearchParams) {
  const g = globalThis as any;   // (in node, for the checks that read a world's data: the new)
  const s = search ?? new URLSearchParams(g.__vlSearch ?? g.location?.search ?? '');
  return !s.getAll('era').includes('0');
}
