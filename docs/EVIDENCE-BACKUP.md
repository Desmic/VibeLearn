# Evidence backup to Google Drive

26 December 2026, written 12:56 by the supervisor. Owner: Desmic. His words (about 12:55): "a google drive is connected,
you can free up space using backup on google drive, consider network speed and do it in batches, also mention this in
repo, docs etc."

This page is the procedure, the list of batches and the log. Nothing has been uploaded or removed yet (see "State").

## Why

Drive E, where the repo lives, was at 19.5 GB free at 12:50 and had been falling about 2 GB an hour. The two evidence
places, `_scratch_review/` and `experiments/bellweather-arcade/quality/`, hold about 156 GB: stills, frame dumps and
recordings of test runs, and the builders' build copies. Desmic's standing word is that reviews, recordings, verdicts
and building data are never thrown away (they are marketing material and, later, the data for small QA models). So
cold evidence goes to his Google Drive first, and only then leaves the PC.

## What goes, and what never goes

- **Goes:** cold evidence folders: stills, frame dumps, recordings and old audit material that no running task reads.
  None of the folders below holds a file tracked by git or a link into the repo (checked 26 Dec).
- **Stays on the PC:** everything from the current day, the folders running builders write to, and the copy Desmic
  and outside testers play (`_scratch_review/skydive/game`).
- **Is already safe in git, so is not part of this:** source, docs, the ledger `qa/found-20261222.md`, `qa/reviews/`,
  the small text records under `quality/`.
- **Never uploaded:** `.env` or any key; build copies (`game-a` and the like: they hold links to `node_modules` and
  `public` and are rebuilt from a commit; removing one is a deletion and needs Desmic's word, not a backup).
- **Held back until looked at:** `_scratch_review/scratchpad-moved-from-c-20261221` (2.0 GB, a session's scratch
  folder moved off drive C; its contents are read before anything of it leaves the PC).

## How one batch runs

1. Pack the folder into plain tar parts of at most 2 GB each (no compression: pictures do not shrink), one part at a
   time, so an interrupted upload repeats 2 GB at most and the packing never needs more than 2 GB of drive E. A folder
   of tens of thousands of small files uploads many times faster as a few parts than file by file.
2. Write the manifest beside it: every file's path and size, and each part's size and SHA-256.
3. Upload the part and the manifest to the Drive folder `VibeLearn-evidence-backup/<batch>/`. Compare the size and
   checksum Drive reports with the local ones. Then remove the local part file (it is only the copy made for upload).
4. When every part of a folder is verified, the folder is named to Desmic with its size, and removed from the PC on
   his confirmation. Removing is permanent on the PC; the copy on Drive is then the only one.
5. Add the row to the log below, in the same hour.

To bring a folder back: download its parts, check them against the manifest, `tar -xf` each part in the repo root.

## Network

Measured 26 Dec 12:52: 14.8 Mbit/s up (16 MB of random bytes in 8.6 s to a speed-test address), which is about
6.5 GB an hour with the whole line. Uploads are held to about two thirds of that so the line stays usable, and they
pause while a whole-level walk is being recorded or while Desmic says he is on a call. All five batches together are
about 47 GB: eleven to twelve hours of uploading, spread over the batches.

## The batches

Sizes measured 26 Dec 12:52. Oldest and largest first.

| Batch | Folders | Size | Files | What it is |
|---|---|---|---|---|
| B1 | `experiments/bellweather-arcade/quality/av4` | 18.3 GB | 63,997 | 22-23 Dec: the frame dumps of two whole plays (1920x1080 and 844x390) with their sound, cut for Astra's fourth review |
| B2 | `experiments/bellweather-arcade/quality/av3`, `_scratch_review/av5` | 9.7 GB | 41,950 | 21-23 Dec: the third and fifth review's frames and recordings |
| B3 | `_scratch_review/zm1/s`, `_scratch_review/jb1/looks-step8`, `_scratch_review/st2/looks` | 6.5 GB | 5,797 | 24-25 Dec: stills of Zip's model work, of the joined build's eighth step and of the pieces game |
| B4 | `experiments/bellweather-arcade/quality/sb1`, `quality/ld1`, `quality/sw3`, `quality/ps1` | 6.6 GB | 53,721 | 22-23 Dec: the seal, the level's dressing, the swarm and the pieces: builders' evidence |
| B5 | `_scratch_review/wf1`, `_scratch_review/astra-20261213-evidence`, `_scratch_review/level-audit-17` | 5.9 GB | 76,964 | 13-19 Dec: older review and audit material |

Not backed up, because it can be rebuilt from a commit; proposed to Desmic for plain removal instead:
`_scratch_review/st2/old-out` (2.0 GB, an old build output).

## Log

| Batch | Parts | Uploaded (date, time) | Verified how | Where on Drive | Removed from the PC |
|---|---|---|---|---|---|
| (none yet) | | | | | |

## State

26 Dec 12:56: prepared. The Google Drive connector showed as still connecting in the supervisor's session, so no tool
for the upload was at hand yet; the first batch starts when it is, and this page then names the tool. From 12:55 the
builders save new stills as JPEG instead of PNG, which slows the fall of free space.
