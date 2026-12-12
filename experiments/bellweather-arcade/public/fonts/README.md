# Faces for the in-world interface (task P1-H1, `?hud=world`)

Open-licence faces from Fontsource (npm `@fontsource/<name>` 5.3.1), vendored here so the shared `node_modules` is not
touched. Each is subset with fonttools `pyftsubset` to the characters the game's lines use (Basic Latin, Latin-1, curly
quotes, ellipsis, dashes; Caveat Brush to Basic Latin and the typographic punctuation, to stay under the 60 KB budget), as
woff2. Loaded only when the switch is on (src/hud-world.ts).

| File | Face | Weight | Size | Licence | Source |
| --- | --- | --- | --- | --- | --- |
| alegreya-latin-700.woff2 | Alegreya (warm calligraphic serif) | 700 | 17.3 KB | SIL OFL 1.1 (OFL-alegreya.txt) | @fontsource/alegreya 5.3.1 |
| kalam-latin-700.woff2 | Kalam (lettered hand) | 700 | 20.3 KB | SIL OFL 1.1 (OFL-kalam.txt) | @fontsource/kalam 5.3.1 |
| caveat-brush-latin-400.woff2 | Caveat Brush (brush) | 400 | 23.5 KB | SIL OFL 1.1 (OFL-caveat-brush.txt) | @fontsource/caveat-brush 5.3.1 |
| fraunces-latin-600.woff2 | Fraunces (soft "wonky" serif) | 600 | 15.7 KB | SIL OFL 1.1 (OFL-fraunces.txt) | @fontsource/fraunces 5.3.1 |

The OFL allows use, embedding and redistribution in a shipped commercial game, and subsetting (a modified version may not
use a Reserved Font Name; Fontsource's builds declare none for these). Bundled with the licence text as it requires.
