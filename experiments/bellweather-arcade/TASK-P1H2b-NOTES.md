# TASK P1H2b notes

Started 2026-12-14 on branch p1h2b from eea0d24. Lock /tmp/claude-0/game.lock.1. Scratch /tmp/claude-0/P1H2b.

## Brief change (supervisor, 14 Dec 01:35, owner: "Landscape only")
- No 393x760 flow runs, nothing for portrait. Gates: npm check 18/18; hud-goals; flow 844x390 --reading switch off and
  VL_EXTRA='&hud=world' (only the outlook-rail failure allowed). Look at 740x360, 932x430, and 1280x720 for a moment or two.

## Done
- Read docs. Base build b-0f60646a07d7 frozen at /tmp/claude-0/P1H2b/base/out (node_modules symlinked).
- tools/readtable.mjs written (patient player, title -> end of first flight, per-line table).

## Done (cont.)
- Part 1: tools/readtable.mjs (patient speedrun route to the flight's landing, per-line table). Need data HUD_READING in
  src/worlds/first-words-hud.ts. Base (b-0f60646a07d7) voices on: stretch 335.5 s, 76 lines, 47 of 54 judged short.
- Part 2 (in progress, uncommitted): kit air-letters `read` spec (fast reveal, fullFor, owed(), read()); guide readHold/readBusy
  (bark/card/thought/toast held while owed; new speech waits in readWaiting, 20 s stale); hud-world: goal held while owed,
  labels and folk greetings kept until read, folk not over owed goal, toast not over a thought. b-92e1333bcc28: 12 short.
- Scripts: /tmp/claude-0/P1H2b/rt.sh <name> <root> <voices>; batch1.sh (base v1/v0, b5 v1/v0) -> rt/<name>/readtable.md

- Commit 2562be8: parts 1-3 (+ Skip mark CSS). hud-goals passes (extended). kitcheck fixed (playserver named Zip).
- batch1 numbers: base v1 41/48 short, 335.6 s; base v0 44/51, 323.4 s; b-24c5fccca69d v1 11/46, 315.9 s; v0 8/45, 334.3 s.
- After that: callouts wait for an owed thought (guide.voiceAbove('callout')), readBusy includes toast, kept lines come back
  after talk within HUD_WORLD.keepBack 6 s. Build b-da80f920aa32 frozen at /tmp/claude-0/P1H2b/b6.

- batch2 on b-da80f920aa32: readtable v1 5/42 short, 316.8 s; v0 4/44 short, 315.1 s. firstminute >1 to read: base 3.8 s,
  b6 3.8 s (title + lab chat; a bark fading while the next thought arrives). Goal on screen in the first minute 11.5 -> 11.8 s.
  Flow 844 --reading: switch off 425/1 (rail only, = baseline); hud=world 424/2: rail + chime "Oriel says what the tower does
  in passing" (her 'how' line, said as the ring opens, now waits for her first line to be read; said ~later, next check lists
  it). Left failing as written: report it.
- batch3.sh: moments (off base vs b6 word,attack; old vs paint wordsup,goal1,lost,misfire,attack; strip; 740/932/1280),
  flow --only chime rerun, npm check -> batch3.done

- batch3/4: switch-off frames base vs b6 identical interface (pixel diffs only in animated scene); npm check 18/18; chime
  Oriel failure reproduces with --only chime (77/1). Sheets /tmp/claude-0/P1H2b/sheet-{off,a,b,vp,1280}.png, strip.png.
  Seen: callout frame showed two world labels in the sky under NEW MISFIRE! -> fix: labels wait under callout/cut-in, one
  label at a time (b-0cf97ae9883f, frozen b7). Shield tag is not DOM (3D word over the kid, from echo.ts): not in allowed files.
  Callout font is kit/peal-bells.ts (Trebuchet): not in allowed files. Satchel: left.
- batch5.sh on b7: hud-goals, misfire moment, readtable v1/v0, flows hw/def 844, npm check -> batch5.done

- FINAL b-0cf97ae9883f (frozen /tmp/claude-0/P1H2b/b7): hud-goals pass; npm check 18/18; flow 844 --reading off 425/1 (rail),
  hud=world 424/2 (rail + chime Oriel, left failing as written); readtable v1 5/40 short 314.7 s, v0 11/48 short 316.4 s.
  Report sent after this.

## Next (old)
- batch2.sh running (readtable b6 v1/v0, firstminute base/b6 with hud=world, flow hw844 + def844 --reading) -> batch2.done
- then: npm check, moments/sheets (hudmoments wordsup,goal1,lost,misfire,attack; strip), 740x360/932x430/1280x720 looks,
  shield tag, callouts (font is kit/peal-bells.ts goldWordTexture Trebuchet: outside the allowed files), satchel (likely left).

## Measurements

## Commits
