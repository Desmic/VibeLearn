// What the way thread spells (kit/way-thread.ts): the thing the goal sends you to, read off the goal line. A word in
// quotes is the word to catch; otherwise the last of these that the goal names (the place the marker stands: "Hang the
// lantern on the skiff" is the skiff). Nothing named: plain drifting letters.
export const WAY_WORDS = ['satchel', 'notes', 'gate', 'relay', 'skiff', 'loom', 'bells', 'outlook', 'words', 'lantern', 'mira'];
export function wayWord(goal: string): string | null {
  const q = goal.match(/“([^”]+)”/); if (q) return q[1];
  // (an isle's name is where you fly to, not where the marker stands: "Board the skiff to Loom Isle" is the skiff)
  const g = goal.toLowerCase().replace(/\b\w+ isle\b/g, ''); let best: string | null = null, at = -1;
  for (const w of WAY_WORDS) { const i = g.lastIndexOf(w); if (i > at) { at = i; best = w; } }
  return best;
}
