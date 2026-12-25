"""(task MU1) one sound file and one silent picture of mu1-record.mjs put into one .webm, nothing coded anew; and the list of which piece plays from which second.
  python tools/probes/mu1-mux.py <events.json> <sound.webm> <picture.webm> <out.webm> [lead]      lead: s from the page's making to the picture's first frame (measured: see LEAD)"""
import sys, json, struct
LEAD = 0.63   # measured 25 Dec with a page that turned white and sounded at one moment: .61 to .64 s
def vint(b, i, keep):
    n, m = 1, 0x80
    while not b[i] & m: m >>= 1; n += 1
    v = b[i] if keep else b[i] & (m - 1)
    for k in range(1, n): v = v << 8 | b[i + k]
    return v, i + n, (not keep and v == (1 << 7 * n) - 1)
def read(p):
    b = open(p, 'rb').read(); i, T, frames, track = 0, 0, [], None
    while i < len(b) - 2:
        t, j, _ = vint(b, i, True); s, j, unk = vint(b, j, False)
        if t in (0x18538067, 0x1F43B675, 0x1654AE6B, 0xA0): i = j; continue
        if t == 0xAE: track = b[j:j + s]
        if t == 0xE7: T = int.from_bytes(b[j:j + s], 'big')
        if t in (0xA3, 0xA1):
            _, k, _ = vint(b, j, False); d = b[k + 3:j + s]; frames.append((T + struct.unpack('>h', b[k:k + 2])[0], bool(b[k + 2] & 0x80), d))
        if unk: i = j; continue
        i = j + s
    return track, frames
def size(n): return struct.pack('>Q', n | 1 << 56)
def el(i, d): return i.to_bytes((i.bit_length() + 7) // 8, 'big') + size(len(d)) + d
def num(n): return n.to_bytes(max(1, (n.bit_length() + 7) // 8), 'big')
def entry(track, no):   # the track as it was, under a number of its own
    out, i = el(0xD7, num(no)) + el(0x73C5, num(no)), 0
    while i < len(track):
        t, j, _ = vint(track, i, True); s, j, _ = vint(track, j, False)
        if t not in (0xD7, 0x73C5): out += el(t, track[j:j + s])
        i = j + s
    return el(0xAE, out)
def mux(sound, picture, out, late):   # late: s the sound began after the picture's first frame
    ta, A = read(sound); tv, V = read(picture); a0 = A[0][0]
    F = sorted([(t, 1, not d[0] & 1, d) for t, _, d in V] + [(round(t - a0 + late * 1000), 2, True, d) for t, _, d in A], key=lambda f: (f[0], f[1])); F = [f for f in F if f[0] >= 0]
    end = F[-1][0] + 20; body, cl, start, cues = [], b'', None, []; pos = 0
    head = el(0x1549A966, el(0x2AD7B1, num(1000000)) + el(0x4489, struct.pack('>d', end)) + el(0x4D80, b'mu1') + el(0x5741, b'mu1')) + el(0x1654AE6B, entry(tv, 1) + entry(ta, 2)); pos = len(head)
    def flush():
        nonlocal cl, pos
        if start is not None: c = el(0x1F43B675, el(0xE7, num(start)) + cl); body.append(c); pos += len(c)
        cl = b''
    part = []
    for t, no, key, d in F:
        if start is None or t - start > 5000 or (no == 1 and key and t > start):
            cl = b''.join(part); flush(); part = []; start = t
            if no == 1 and key: cues.append((t, pos))
        part.append(el(0xA3, bytes([0x80 | no]) + struct.pack('>h', t - start) + bytes([0x80 if key else 0]) + d))
    cl = b''.join(part); flush()
    cue = el(0x1C53BB6B, b''.join(el(0xBB, el(0xB3, num(t)) + el(0xB7, el(0xF7, num(1)) + el(0xF1, num(p)))) for t, p in cues)); seg = head + b''.join(body) + cue
    open(out, 'wb').write(el(0x1A45DFA3, el(0x4286, b'\1') + el(0x42F7, b'\1') + el(0x42F2, b'\4') + el(0x42F3, b'\x08') + el(0x4282, b'webm') + el(0x4287, b'\4') + el(0x4285, b'\2')) + el(0x18538067, seg)); return end / 1000
if __name__ == '__main__':
    E = json.load(open(sys.argv[1])); lead = float(sys.argv[5]) if len(sys.argv) > 5 else LEAD; late = (E['recs'][0]['wall'] - E['from']) / 1000 - lead
    print(f'{mux(sys.argv[2], sys.argv[3], sys.argv[4], late):.1f} s; the sound begins {late:.2f} s after the picture')
