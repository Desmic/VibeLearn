# tools/archive

One-off scripts from the September 2026 art experiments (atelier, portal, facade, canopy, courier, camera-cache checks and
look captures) that used to sit loose in the game folder. They are kept as written, in git, because the notes in
`docs/experiments/` name them. They no longer run on this build (they write to `../../artifacts/...`, read `./public/...` or
`./src/*.ts` relative to the game folder, and some load files that have since moved). `toolsyntax` does not parse them and
`kitcheck` does not list them. To use one again, copy it to `tools/probes/` and fix its paths.

See `tools/probes/` for the task-named probes that still start, and `tools/CHECKS.md` for the real checks.
