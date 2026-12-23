"""AS2, fourth round: quality/as2/f4-*.jpg, round three on the left, round four on the right. usage: python sheets4.py <scratch folder with c4a c4b t4a t4b>"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]
exec(open(os.path.join(HERE, "sheets2.py"), encoding="utf-8").read().split("def ab(")[0])      # its `sheet` and where it puts things
lay = sheet
KS = ("rest", "asking", "puzzled", "blink", "open", "wide", "round")
def pairs(folder, name): return [(f"{S}/{d}/{name}{k}.jpg", f"{t}: {k}") for k in KS for d, t in ((folder + "b", "BEFORE (round 3)"), (folder + "a", "AFTER (round 4)"))]
for li, n in (("shade", "in-shade"), ("warm", "in-light")):
    lay(f"f4-close-{n}", pairs("c4", f"c-{li}-"), 4)
    for z, r in (("844", "844x390"), ("1920", "1920x1080")): lay(f"f4-{r}-{n}", pairs("t4", f"t{z}-{li}-"), 4 if z == "844" else 2)
lay("f4-views", [(f"{S}/{d}/{v}.jpg", f"{t}: {l}") for d, t in (("c4b", "BEFORE (round 3)"), ("c4a", "AFTER (round 4)")) for v, l in (("q-shade", "shade"), ("q-warm", "light"), ("u-warm", "from Zip's place"))], 3)
lay("f4-other-shapes", [(f"{S}/{d}/c-shade-{k}.jpg", f"{t}: {k}") for d, t in (("c4b", "BEFORE"), ("c4a", "AFTER")) for k in ("let-through", "no-entry", "reading", "closed", "teeth", "smirk", "open-smile", "frown")], 8)
