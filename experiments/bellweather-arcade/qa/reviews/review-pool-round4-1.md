# A reader over SB3's round four (commit f3fc025), 26 December 2026

One reader (Opus 5.6), by reading the commit and four of the builder's still sheets; nothing was run. The brief: only
what stops the level or what a player would notice. A second reader comes only if the first finds something.

**Findings: none.**

## One small thing, not a finding (with SB3)

`tickMood` places the sun (`skyMood.tick`) before `skyMood.centre` moves its target, so the redraw made on a height
change uses the sun's old place. After "Back to safe ground" from a water stone the kept shadow map is drawn once with
the sun about 34 m below the ground, so sun shadows near him would be missing or wrong until he walks 8 m or something
else redraws the map. The ground itself should stay lit, because the seal's paving casts nothing. The reader's mend: in
`centre`, also set `o.sun.position` from the new target plus `cur.sunDir` times `sunDist`. By reading; not seen.

## Checked and fine

1. **The light bridges.** The deck height is only drawn. Walking comes from flat walk circles (`addWalkRegion`:
   INWARD_WAY.path, path2, beyond, and the bridge ends) and his height is always standingY0 .13, so no step or join can
   stop or drop him, by keys or by touch. The bezier's real rise is half the bow (.005), so the deck tops out at .127,
   under his soles (.13) and his contact spot (.131). The ribbons follow the same curve and have no solids. The stills
   show feet whole on the two pool bridges and at the start of the third.
2. **The Warden's scene.** `low.aside` is read only in place(), and only for a shot with both `pos` and `aside`, which
   is `low` alone. It runs once at each of its two cuts ('come' and 'offer'), after Zip has been set inside the staging
   box. The divisor cannot reach zero (d is at least 3, D is 16.2). For the staged places worked through, the lens stays
   within about 2.8 m of the middle and he stays in the picture. The planter there (court-bed) is already hidden for
   `low`, and clearFolk runs after the lens has moved. No step, timer or hand-back was touched, so the scene ends and
   frees the player as before.
3. **The hand signs.** Only the 'talk' mark's place changed. It has no touch form, so phones are unaffected. A missing
   line box falls back safely, the switch of ends has a memory so it does not flicker, and x is held inside the right
   edge.
4. **The sun's shadow box.** `onStone.on` is true only between moored() and offIsle(). Everywhere else the height is 0,
   as before, so the court, pool, seal and Gate behave as they did. A jump on the stone (over 2 m) only redraws the map.
   After the ride home the 8 m rule redraws it several times on the way. The new first import in main.ts pulls in only
   three and a data file, so the title still comes up first.
5. **The bud and the ring.** The bud's size, colour and opacity return exactly to the old values from 3.6 m. The .8
   applies only to words already said when no word leads; the LEAD dimming at the seal is unchanged.

## Known before the read (the builder's own list)

On the bridge past the seal only the first half metre was seen; the line that puts the Tab mark beyond him is not
proven by a still; an umbrella made on a stone shows no sun shadow (in work); the E mark cut by the lower edge on the
water stone from some angles (in work); his pale hair can cross a pale ring in the Warden's wide shot; the court's
shadows were not compared side by side with the old build.
