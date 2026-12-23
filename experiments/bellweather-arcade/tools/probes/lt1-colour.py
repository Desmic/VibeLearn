"""(task LT1) no window: what a painted colour becomes on flat ground, in shade and in sun, under a scene of the light plan.
python lt1-colour.py <folder with plan.json from lt1-plan.mjs>
A hand copy of painted.ts (bounce, sun, rim), three's hemisphere and Lambert, Khronos Neutral and the look's grade: change one there, change it here.
Not in it: glow, contact shade, haze, strokes, High's whole-frame paint. A compass for picking numbers, never a verdict."""
import json, sys
import numpy as np
hx = lambda s: np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)]) / 255
lin = lambda a: np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
enc = lambda a: np.where(a <= .0031308, a * 12.92, 1.055 * np.clip(a, 1e-9, None) ** (1 / 2.4) - .055)
tohex = lambda c: '#' + ''.join(f'{int(round(v * 255)):02x}' for v in np.clip(c, 0, 1))
smooth = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
def neutral(c):
    x = c.min(); c = c - (x - 6.25 * x * x if x < .08 else .04); p = c.max(); s = .8 - .04
    if p < s: return c
    d = 1 - s; n = 1 - d * d / (p + d - s); c = c * n / p; g = 1 - 1 / (.15 * (p - n) + 1); return c * (1 - g) + n * g
def grade(v, split=2.2, sat=1.15, curve=.26):
    l = v @ [.2126, .7152, .0722]; v = v + np.array([-.012, -.006, .03]) * split * (1 - smooth(0, .55, l)); v = v * (1 + (np.array([1 + .035 * split, 1, 1 - .045 * split]) - 1) * smooth(.45, 1, l))
    v = np.clip(l + (v - l) * sat, 0, 1); return v + (v * v * (3 - 2 * v) - v) * curve
WARM = np.array([1.06, 1, .92]); LOOK = 1.15
def shown(albedo, L, lit, nv=.35, back=.5, mul=1., lift=0., wet=0):
    """albedo linear; lit 0 shade .. 1 sun; nv: how steeply the lens looks at the ground (1 straight down); mul, lift: GP1's own factors"""
    nl = np.sin(np.radians(L['sun'][1])); E = lin(hx(L['hemiSky'])) * L['hemiIntensity'] + lin(hx(L['shade'])) * L['shadeK'] * (1 - lit)
    E = E + lin(hx(L['sunColor'])) * L['sunIntensity'] * lit * (1 + (.72 / max(nl, .18) - 1) * .35) * WARM * nl + lin(hx(L['rim'])) * L['rimK'] * (1 - nv) ** 3 * (.25 + .75 * back)
    o = E * albedo / np.pi * (1 + (np.array(mul) - 1) * lit) + albedo * lift; return grade(enc(np.clip(neutral(o * L['exposure'] * LOOK), 0, 1)))
def say(c): return f"{tohex(c)} grey {c @ [.299, .587, .114] * 100:3.0f} sat {(c.max() - c.min()) / max(c.max(), 1e-6) * 100:3.0f}"

if __name__ == '__main__':
    P = {r['id']: r for r in json.load(open(sys.argv[1] + '/plan.json', encoding='utf8'))}; now = P['(today, everywhere)']; m = dict(P['morning'])
    old = dict(m, sunColor='#ffd79c', sunIntensity=4.2, hemiSky='#9cc0ff', hemiIntensity=.2, shade='#5a4cc0', shadeK=.42, exposure=.88)
    a = dict(m); b = dict(m, shade='#6a50c8', shadeK=.42, hemiSky='#8fa8f0', hemiIntensity=.24)
    stone = np.mean([lin(hx(t)) for t in ('#8f82a0', '#9e8ea4', '#7f7698', '#ac9aa4')], 0) * .92; sweep = lin(hx('#e25a5e')); lift, sl = lin(hx('#ffab9c')) * .16, lin(hx('#ff9c98')) * .55
    for name, L in (('today', now), ('first paper plan (GP1 sheet p4)', old), ('plan as data now', a), ('b: less blue, more fill', b)):
        print(name)
        for what, al, li, mu in (('stone', stone, lift, (1.9, 2.1, 1.7)), ('sweep', sweep, sl, (1.1, 1.5, 1.5)), ('cream', lin(hx('#efe2d2')), 0, 1)):
            print(f"  {what:6} shade {say(shown(al, L, 0, lift=li))}   leaf shade (.18 sun) {say(shown(al, L, .18, mul=mu, lift=li))}   sun {say(shown(al, L, 1, mul=mu, lift=li))}   | without GP1's own light: shade {say(shown(al, L, 0))} sun {say(shown(al, L, 1))}")
