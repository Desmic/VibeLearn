"""AS2, fifth round: quality/as2/f5-*.jpg, round four on the left, round five on the right. usage: python -B sheets5.py <scratch folder with c4a t4a c5 t5>"""
import os, sys
HERE = os.path.dirname(os.path.abspath(__file__)); S = sys.argv[1]
exec(open(os.path.join(HERE, "sheets2.py"), encoding="utf-8").read().split("def ab(")[0])      # its `sheet` and where it puts things
def pairs(a, b, name): return [(f"{S}/{d}/{name}{k}.jpg", f"{t}: {k}") for k in ("rest", "asking", "open", "blink") for d, t in ((a, "ROUND 4"), (b, "ROUND 5"))]
for li, n in (("shade", "in-shade"), ("warm", "in-light")): sheet(f"f5-844x390-{n}", pairs("t4a", "t5", f"t844-{li}-"), 2)
sheet("f5-close-in-light", pairs("c4a", "c5", "c-warm-"), 4)
