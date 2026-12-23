// (task FS1, CR3c-06, B15) A thing that falls onto something says so, with its speed (m/s), and whatever listens sounds it. The one who falls knows
// when it has landed; a listener that guesses it from heights knocks for things that only shrink or shift where they lie.
export const landing = { on: null as ((speed: number) => void) | null };
