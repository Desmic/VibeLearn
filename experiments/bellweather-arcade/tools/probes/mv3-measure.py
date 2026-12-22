# Task MV3: what the frames of a mv3-stage.mjs run say (rows.json: every bone's place each frame; skin.json: her mesh).
#   python tools/probes/mv3-measure.py <run dir> [<run dir> ...]
# A foot is planted while its ankle is within .035 m of its rest height AND moves slower than .35 m/s over the ground (the foot
# lock's own numbers; speed over ~.1 s). Sliding: how far it moves over the ground from the start to the end of each plant.
import json, sys, numpy as np
def mat(e): return np.array(e).reshape(4, 4).T
def ang(v): return np.degrees(np.arctan2(v[0], v[2]))   # 0: +z
def wrap(a): return (a + 180) % 360 - 180
for d in sys.argv[1:]:
    J = json.load(open(d + '/rows.json')); R = [r for r in J['rows'] if 0 <= r['t'] <= 7.95 and r['shown']]; skin = json.load(open(d + '/skin.json'))
    t = np.array([r['t'] for r in R]); print('==', d, 'frames', len(R), 'clips', list(dict.fromkeys((r['clip'], r['motion']) for r in R)))
    pos = lambda b: np.array([[r['m'][b][12], r['m'][b][13], r['m'][b][14]] for r in R])
    root = np.array([r['root'] for r in R]); floor = root[0, 1]
    print('root', root[0, :3].round(2), '->', root[-1, :3].round(2), 'travel', round(float(np.hypot(*(root[-1, [0, 2]] - root[0, [0, 2]]))), 2), 'm; off walkable frames', sum(not r['walk'] for r in R), '; root y range', root[:, 1].min(), root[:, 1].max())
    # feet
    for S in 'LR':
        p = pos('Foot' + S); h = p[:, 1] - floor - .11
        sp = np.zeros(len(t))
        for i in range(len(t)):
            a = np.searchsorted(t, t[i] - .05); b = min(len(t) - 1, np.searchsorted(t, t[i] + .05)); sp[i] = np.hypot(*(p[b, [0, 2]] - p[a, [0, 2]])) / max(t[b] - t[a], 1e-3)
        low = h < .035; pl = low & (sp < .35); skate = low & (sp >= .35); out = []; i = 0
        while i < len(t):
            if pl[i]:
                j = i
                while j + 1 < len(t) and pl[j + 1]: j += 1
                if t[j] - t[i] > .12: out.append((round(t[i], 2), round(t[j], 2), round(float(np.hypot(*(p[j, [0, 2]] - p[i, [0, 2]]))) * 100, 1), round(float(max(np.hypot(p[i:j+1, 0] - p[i, 0], p[i:j+1, 2] - p[i, 2]))) * 100, 1)))
                i = j + 1
            else: i += 1
        dt = np.diff(t, prepend=t[0]); print(f' foot {S}: height over rest {h.min()*100:.1f}..{h.max()*100:.1f} cm; planted {dt[pl].sum():.1f} s; low but moving over .35 m/s: {dt[skate].sum():.2f} s, {(sp*dt)[skate].sum()*100:.0f} cm')
        print('   plants (from, to, net cm, most cm):', out, ' sum', round(sum(o[2] for o in out), 1))
    # head against the Warden
    want = [0, 1, 2, 2.5, 3, 3.5, 4, 4.5, 5.5, 6.5, 7.9]
    line = []
    for w in want:
        i = int(np.argmin(abs(t - w))); r = R[i]; f = lambda b: -mat(r['m'][b])[:3, 2]; hd = f('Head'); he = mat(r['m']['Head'])[:3, 3]; W = np.array(r['w']) - he; Z = np.array([r['z'][0], r['z'][1] + 1.35, r['z'][2]]) - he
        el = lambda v: np.degrees(np.arcsin(v[1] / np.linalg.norm(v)))
        a = lambda v: round(float(np.degrees(np.arccos(np.dot(hd, v) / np.linalg.norm(v) / np.linalg.norm(hd)))))
        line.append(f"{w}: off him {round(float(wrap(ang(hd)-ang(W))))} side {round(float(el(hd)-el(W)))} up, off Zip {a(Z)}, chest off him {round(float(wrap(ang(f('Chest'))-ang(W))))}/{round(float(el(f('Chest'))))}, hips {round(float(wrap(ang(f('Hips'))-ang(W))))}")
    print(' head (degrees; + is to her left of him):'); [print('  ', l) for l in line]
    # the mesh: hand and forearm points inside the trunk (round the chest's line, slice by slice); legs through the skirt
    B = max(skin, key=lambda s: len(s['P'])); P = np.array(B['P']).reshape(-1, 3); I = np.array(B['I']).reshape(-1, 4); Sw = np.array(B['S']).reshape(-1, 4); inv = [mat(m) for m in B['inv']]; bind = mat(B['bind']); names = B['bones']; H = np.c_[P, np.ones(len(P))] @ bind.T
    dom = np.array([names[k] for k in I[np.arange(len(I)), Sw.argmax(1)]]); solid = Sw.max(1) > .7
    trunk = np.isin(dom, ['Hips', 'Spine', 'Chest']); worst = []
    for k in range(0, len(R), max(1, len(R) // 80)):
        r = R[k]; M = np.array([(mat(r['m'][n]) if n in r['m'] else np.eye(4)) @ inv[i] for i, n in enumerate(names)])
        V = np.einsum('vkij,vj->vki', M[I], H)[:, :, :3]; V = (V * Sw[:, :, None]).sum(1)
        C = mat(r['m']['Chest']); L = (np.c_[V, np.ones(len(V))] @ np.linalg.inv(C).T)[:, :3]   # in the chest's own frame
        T = L[trunk]; row = [round(t[k], 2)]
        for part in (['HandL', 'FingersL', 'FingerTipsL'], ['LowerArmL'], ['HandR', 'FingersR', 'FingerTipsR'], ['LowerArmR']):
            A = L[np.isin(dom, part) & solid]; deep = 0; near = 9
            for q in A[::4]:
                s = T[abs(T[:, 1] - q[1]) < .03]
                if len(s) < 8: continue
                c = s[:, [0, 2]].mean(0); v = q[[0, 2]] - c; a = np.arctan2(v[1], v[0]); sa = np.arctan2(s[:, 2] - c[1], s[:, 0] - c[0]); m = abs((sa - a + np.pi) % (2 * np.pi) - np.pi) < .3
                if not m.any(): continue
                gap = np.hypot(*v) - np.median(np.hypot(s[m, 0] - c[0], s[m, 2] - c[1])); near = min(near, gap)
            row.append(round(float(near) * 100, 1))
        # knees and ankles against the trunk/skirt bones' cloth: the shins crossing each other
        kl, kr = [mat(r['m'][n])[:3, 3] for n in ('LowerLegL', 'LowerLegR')]; al, ar = [mat(r['m'][n])[:3, 3] for n in ('FootL', 'FootR')]
        u = np.linspace(0, 1, 9)[:, None]; a = kl + (al - kl) * u; b = kr + (ar - kr) * u; row.append(round(float(np.min(np.linalg.norm(a[:, None] - b[None], axis=2))) * 100, 1)); worst.append(row)
    w = np.array(worst); print(' nearest gap to the trunk\'s surface, cm (under 0: inside):', {n: (float(w[:, i + 1].min()), 'at', float(w[w[:, i + 1].argmin(), 0])) for i, n in enumerate(['hand L', 'forearm L', 'hand R', 'forearm R', 'shin to shin'])})
    # the left hand and the chest: how far from the breastbone (chest joint, 9 cm out, 4 cm up)
    for w0 in (4.5, 5.5, 7.9):
        i = int(np.argmin(abs(t - w0))); C = mat(R[i]['m']['Chest']); hl = np.linalg.inv(C) @ np.append(mat(R[i]['m']['HandL'])[:3, 3], 1); hr = np.linalg.inv(C) @ np.append(mat(R[i]['m']['HandR'])[:3, 3], 1); print(f'  {w0}: wrists in the chest\'s frame (x right, y up, z back) L {hl[:3].round(2)} R {hr[:3].round(2)}')
