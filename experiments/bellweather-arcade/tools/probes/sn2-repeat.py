# Task SN2: where a recording repeats itself exactly (the tap's own fault, not the game's): python tools/probes/sn2-repeat.py a.wav ...
# The SN1 tap is a ScriptProcessor (4096 samples, two buffers) read on the page's thread. While that thread is held, its queued
# callbacks all read the same two buffers: the file then holds the same 8192 samples again and again, a tone fluttering at 5.9 Hz.
import sys, numpy as np; sys.path.insert(0, __file__.rsplit('sn2-repeat', 1)[0]); from importlib import import_module
load = import_module('sn2-spec').load
for p in sys.argv[1:]:
    x, r = load(p); B = 4096; n = len(x) // B; q = x[:n * B].reshape(n, B); runs = []; loud = lambda i: np.sqrt(np.mean(q[i] ** 2)) > 1e-5
    same = [i >= 2 and loud(i) and np.array_equal(q[i], q[i - 2]) for i in range(n)]
    i = 0
    while i < n:
        if same[i]:
            j = i
            while j < n and same[j]: j += 1
            runs.append((i, j)); i = j
        else: i += 1
    tot = sum(b - a for a, b in runs) * B / r
    print(p, f'{len(x) / r:.1f} s, {tot:.2f} s of it exact repeats:')
    for a, b in runs:
        s = q[a - 2:a].ravel(); f = np.abs(np.fft.rfft(s * np.hanning(len(s)))); k = np.argsort(f)[::-1][:400]; pk = []
        for m in k:
            hz = m * r / len(s)
            if all(abs(hz - o) > 40 for o in pk): pk.append(hz)
            if len(pk) == 4: break
        print(f'   {a * B / r:7.2f} to {b * B / r:7.2f} s ({(b - a) * B / r:5.2f} s)  level {20 * np.log10(np.sqrt(np.mean(s ** 2)) + 1e-9):6.1f} dBFS  strongest', [round(o) for o in pk])
