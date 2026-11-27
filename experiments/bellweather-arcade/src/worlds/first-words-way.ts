// What the way thread spells (kit/way-thread.ts): the thing the goal sends you to, read off the goal line. A word in
// quotes is the word to catch; otherwise the last of these that the goal names (the place the marker stands: "Hang the
// lantern on the skiff" is the skiff). Nothing named: plain drifting letters. A word already in hand and said "at" a
// place ("Say “kite” at the outlook wind") sends you to the place: the thread spells it (run 46: "I walked the wrong way
// looking for the outlook wind").
export const WAY_WORDS = ['satchel', 'notes', 'gate', 'relay', 'skiff', 'loom', 'bells', 'outlook', 'words', 'lantern', 'mira', 'bed', 'hook'];
const lastNamed = (g: string) => { let best: string | null = null, at = -1; for (const w of WAY_WORDS) { const i = g.lastIndexOf(w); if (i > at) { at = i; best = w; } } return best; };
export function wayWord(goal: string): string | null {
  const q = goal.match(/“([^”]+)”/);
  if (q) { const at = goal.slice((q.index ?? 0) + q[0].length).match(/^\s+at\s+(.+)$/i); return (at && lastNamed(at[1].toLowerCase())) || q[1]; }
  // (an isle's name is where you fly to, not where the marker stands: "Board the skiff to Loom Isle" is the skiff)
  return lastNamed(goal.toLowerCase().replace(/\b\w+ isle\b/g, ''));
}
