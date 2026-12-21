# Third-party licences (snapshots)

Copies of the licence files shipped inside each download, kept with the game so the terms
are on record even if the source page changes. Checked 3 Oct 2026.

| Asset | Used as | Licence | Download (sha256) |
| --- | --- | --- | --- |
| Quaternius, Stylized Nature MegaKit (Standard, free tier), downloaded 30 Sep 2026 | `public/kits/nature-meadow.glb` (built by `authoring/kits/build_kit.py`) | CC0 1.0 Universal (`quaternius-stylized-nature-megakit-standard.txt`) | `stylized_nature_megakitstandard.zip` 298f6732b872e4cf7b30e6e7abf9641c7f6dc6b326df37ac089533ed7e3d58c9 |
| Quaternius, Universal Animation Library (Standard), downloaded 29 Sep 2026 | `public/characters/zip-ual-clips.json`, `ual-acting.json`, `ual-other.json` and `warden-clips.json` (all 43 clips, baked by `tools/bake-ual.js` with the maps in `tools/bonemaps/`; task AN1, 20 Dec 2026) | CC0 1.0 Universal (`quaternius-universal-animation-library-standard.txt`) | `Universal Animation Library[Standard].zip` cc73fc4e495b82958207316596317a3f40b9fa38065bde1027937452da537724 |
| Meshy (Pro plan, paid), animation library, 20 Dec 2026 | `public/characters/meshy-talk.json`, `meshy-sit.json`, `meshy-feel.json`, `meshy-other.json` (thirty clips retargeted by Meshy onto our own Mira model, baked by `tools/bake-ual.js` with `tools/bonemaps/meshy-mixamo.json`; task AN2) | Customer-owned output, Meshy Terms 3.2 (`meshy.txt`) | raw files in git-ignored `assets/third-party/meshy/20261220/`, each with `PROVENANCE.txt` |
| CMU Graphics Lab Motion Capture Database (BVH conversion by B. Hahne), fetched 20 Dec 2026 | `public/characters/cmu-crowd.json`, `cmu-talk.json`, `cmu-story.json`, `cmu-other.json` (67 recorded pieces from 55 trials, baked by `tools/bake-ual.js` with `tools/bonemaps/cmu.json`; task AN3) | Free for research and commercial use; the data itself not to be resold; credit line in `cmu-mocap.txt` | raw BVH in git-ignored `assets/third-party/cmu-mocap/bvh/`, with `README.txt` |
| Rhubarb Lip Sync 1.14.0 (Daniel S. Wolf), downloaded 20 Dec 2026 | `public/voice/mouths.json` (mouth cues made by `tools/lipsync.mjs`; the program itself is not shipped) | MIT (`rhubarb-lip-sync.txt`) | `Rhubarb-Lip-Sync-1.14.0-Windows.zip` in git-ignored `assets/third-party/rhubarb-1.14.0/` |
| boona13, threejs-grass-water-shaders, commit 97fb7ea, downloaded 21 Dec 2026 | `src/kit/styled-water.ts` (derived code: the court's lily pool and channel; task WT1) | MIT (`threejs-grass-water-shaders.txt`) | git-ignored `assets/third-party/opensource/threejs-grass-water-shaders-20261221/repo/` |

Everything else in `public/props/` and `public/characters/body-kit.glb` is original work made by the
scripts in `authoring/` (see `public/PROVENANCE-authored.json`).

Code taken from a project with no licence is listed in [UNLICENSED-CODE.md](UNLICENSED-CODE.md) (Desmic's rule of 21 December 2026): each entry is licensed or swapped before a public release.
