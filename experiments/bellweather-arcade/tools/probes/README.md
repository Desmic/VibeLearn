# Probes

One-off scripts that play or look at the game for one task. Most are records of finished tasks: they were copied from each
other and many no longer match the level. Don't copy one, and don't trust an old one's `NOT THERE` or `TIMEOUT` until
`__vlDebug.held()` has said why.

- A new probe imports the maintained player: `import { openGame, takeLock } from './lib/player.mjs'` (the moves, the
  stills, the recording, and the reason printed when a wait or a walk fails).
- The whole level is `tools/wholerun.mjs`. **A task that changes the route or the timing of the level updates that file in
  the same task.**
- `tools/trace.mjs` reads the `trace.json` a run leaves. Where to start: "Finding a cause" in `tools/CHECKS.md`.
