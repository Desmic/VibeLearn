# Task MV1 (Astra): one generated clip of a performer, for motion capture

22 December 2026. Supervisor: Claude (who cannot watch video). Owner: Desmic, 22 Dec, asked whether a video
generator can stand in for filmed acting, and said yes to this one trial. One chat, small: spend as little of your
usage as the task allows. Make no git changes.

## Why

The level's acted moments (the first is below) are built from library clips. We want to learn whether a clip
made by a video model can be turned into usable body motion by a video-to-motion model. The known risk is that
generated people change shape, swap limbs and slide their feet. Your eyes on the moving picture are what settles
whether a clip is clean enough to try.

## What to make

**One video clip, 8 seconds, of one performer doing the action below.** It is a motion-capture reference, not a
film shot: nothing in it needs to look like the game.

- Landscape 16:9, 1080p if the tool offers it, 30 frames a second if it offers it, no sound needed.
- **The camera does not move at all**: locked off on a tripod at chest height, about 3 m from the performer, level,
  no zoom, no cut, no depth blur.
- One adult woman, a made-up person, nobody real. Plain fitted dark clothes (long sleeves, leggings), flat shoes,
  hair tied back. Nothing loose: no skirt, coat, scarf or bag.
- A plain light wall behind her and a plain floor, evenly lit, the line where wall meets floor visible. Nothing
  else in the room, nobody else, no text, no logo.
- **Her whole body is inside the frame the whole time**, head to feet, with space left around her; both feet
  visible throughout.
- The action, timed (she faces the camera unless said):
  1. 0 to 1.5 s: stands still, upright, arms loose at her sides, feet under her hips.
  2. 1.5 to 3 s: her head turns sharply to her left (something is coming from that side), then she takes **two
     quick steps forward and to her left**, and plants her feet wide.
  3. 3 to 4.5 s: her **right arm sweeps out to the side and a little back**, palm open and down, shielding people
     behind her; her left hand comes flat to her chest.
  4. 4.5 to 6.5 s: the left hand leaves her chest and opens forward, palm up, offered; chin up. Brave, and afraid
     underneath: shoulders high, breath short.
  5. 6.5 to 8 s: she holds that pose, weight on both feet, breathing.

## What to check, by watching it

Step through the clip. Regenerate **at most twice** if it fails a check, then stop with the best one.

1. One person only, whole body in frame on every frame, the camera truly still.
2. Feet: when a foot is planted, does it stay put, or slide? Name the times.
3. Limbs: any frame where an arm or leg swaps, doubles, bends the wrong way or passes through the body.
4. Shape: do her height, limb lengths or clothes change during the clip?
5. Does the action follow the five beats, and at about those times?

## Where to save (in the repo; nothing only in your chat)

Folder `experiments/bellweather-arcade/authoring/mocap/mira-mine/source/`:

- `mira-mine-gen-1.mp4` (and `-2`, `-3` if you regenerated), unedited, as the tool gave them.
- `NOTES.md`: the tool and model that made each clip, the exact prompt and settings, the five checks above for
  each clip with times, which clip you would use and why, and what the tool's terms say about who may use the
  output and for what (quote the line and name where you read it; say so if you could not read them).

## If you cannot

If no tool available to you here can generate video, do not try workarounds and do not spend usage on it:
write `NOTES.md` saying so, name what you can make instead (for example a sequence of key-pose stills), and stop.
