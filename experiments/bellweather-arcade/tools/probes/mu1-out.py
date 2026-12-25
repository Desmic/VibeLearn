"""(task MU1) what a recorded walk gives a listener: python tools/probes/mu1-out.py <folder of mu1-record.mjs> <name>
  -> quality/mu1/<name>.mp3 (at most 128 kbit, under 9 MB), <name>.txt (which piece from which second, how loud, his steps), <name>-small.mp4 (960x540, under 9 MB), <name>.mp4 (1920x1080, for a person)
A walk that opened more than one window gives <name>-2 and so on. Loudness is LUFS by ffmpeg's ebur128, over each stretch."""
import sys, json, glob, os, re, subprocess, math
from collections import Counter
FF = 'E:/Projects/VibeLearn/assets/third-party/ffmpeg/ffmpeg-9.1-essentials_build/bin/ffmpeg.exe'; LEAD = .63   # (mu1-mux.py: from the page's making to the picture's first frame)
src, name = sys.argv[1], sys.argv[2]; OUT = 'quality/mu1/'; ff = lambda *a: subprocess.run([FF, '-hide_banner', '-y', *a], capture_output=True, text=True, encoding='utf8', errors='replace')
for n, ev in enumerate(sorted(glob.glob(src + '/*-events.json')), 1):
    E = json.load(open(ev, encoding='utf8')); snd = ev.replace('events.json', 'sound.webm'); to = OUT + name + ('' if n == 1 else f'-{n}'); R = E['recs']; w0 = R[0]['wall']
    r = ff('-i', snd, '-af', 'ebur128=metadata=1,ametadata=print:key=lavfi.r128.M:file=-', '-f', 'null', '-'); M, t = [], 0
    for l in r.stdout.splitlines():
        if 'pts_time:' in l: t = float(l.split('pts_time:')[1])
        elif 'r128.M=' in l: M.append((t, float(l.split('=')[1])))
    secs = M[-1][0]; whole = re.findall(r'I:\s+(-?[\d.]+) LUFS', r.stderr)[-1]; peak = re.findall(r'max_volume: (-?[\d.]+) dB', ff('-i', snd, '-af', 'volumedetect', '-f', 'null', '-').stderr)
    def loud(a, b):
        v = [10 ** (m / 10) for t, m in M if a + .4 <= t < b] or [10 ** (m / 10) for t, m in M if a <= t < b]; return 10 * math.log10(max(1e-12, sum(v) / len(v))) if v else -120
    T = lambda ms: (ms - w0) / 1000; clock = lambda s: f'{int(max(0, s) // 60)}:{max(0, s) % 60:04.1f}'
    L = [x for x in E['line'] if x['rec'] == 0]; live = [(T(x['wall']), x) for x in E.get('living') or []]
    rows, was = [], None
    for x in L:
        where = 'film' if x['film'] else ' '.join(str(v) for v in [x['run'], x['step'] if x['run'] == 'scene' else None, 'Mira: ' + x['mira'] if x['run'] == 'play' and x['mira'] else None, 'page ' + x['page'] if x['run'] == 'play' and x['page'] != 'waiting' else None, 'shell ' + x['shell'] if x['run'] == 'after' and x['shell'] not in ('open', 'off', None) else None, 'ring open' if x['ring'] else None, 'seal ' + x['seal'] if x['seal'] and not x['seal'].startswith('waiting') and x['run'] != 'scene' else None, 'ride: ' + str(x['ride']) if x['ride'] and x['ride'] != 'off' else None] if v)
        k = (x['piece'], x['section'], where)
        if k != was: rows.append((T(x['wall']), *k, x['level'], x['audio'])); was = k
    o = [f'name: {name}{"" if n == 1 else f" (window {n})"}', f'secs: {secs:.0f}', f'whole: {whole} LUFS; loudest sample {peak[0] if peak else "?"} dBFS', f'notes of the score that came late and were dropped: {(E["score"] or {}).get("dropped")}', f'sound contexts made: {len(R)}' + (' (THE SOUND WAS LOST AND MADE ANEW: this file is the first)' if len(R) > 1 else ''), 'In it: everything the game sends to the speakers. Written by the machine; nobody listened.', '', 'which piece, from when', '  from    to      LUFS   piece']
    p = []
    for a in rows:
        if not p or p[-1][1] != a[1]: p.append([a[0], a[1], a[3]])
    for i, (a, pc, wh) in enumerate(p): b = p[i + 1][0] if i + 1 < len(p) else secs; o.append(f'{clock(a):>7} {clock(b):>7}  {loud(a, b):6.1f}  {pc or "(no piece)"}   [{wh}]')
    o += ['', 'everything that changed', '  from    LUFS   piece / section (how open 0..1)   where']
    for i, (a, pc, se, wh, lv, au) in enumerate(rows): b = rows[i + 1][0] if i + 1 < len(rows) else secs; o.append(f'{clock(a):>7} {loud(a, max(b, a + .5)):6.1f}  {(pc or "-") + (" / " + se if pc and se else ""):18} {lv if pc else "":>5}   {wh}' + ('' if au == 'running' else f'  SOUND {au}'))
    if live: o += ['', 'his own sounds and those of what he made (asked for, by kind): ' + ', '.join(f'{k} {v}' for k, v in Counter(x['what'] for _, x in live).most_common()), 'steps, minute by minute: ' + ' '.join(str(sum(1 for t, x in live if x['what'] == 'step' and m * 60 <= t < m * 60 + 60)) for m in range(int(secs // 60) + 1))]
    open(to + '.txt', 'w', encoding='utf8').write('\n'.join(o) + '\n')
    size = lambda f: f'{f} {os.path.getsize(f) / 1e6:.1f} MB'
    kb = next(k for k in (128, 112, 96, 80, 64, 48) if k * secs / 8 < 8800 or k == 48); ff('-i', snd, '-c:a', 'libmp3lame', '-b:a', f'{kb}k', to + '.mp3'); print(size(to + '.mp3'), kb, 'kbit')
    v = E.get('video'); late = (w0 - E['from']) / 1000 - LEAD
    if v and os.path.exists(v):
        q = ff('-i', v, '-itsoffset', f'{late:.3f}', '-i', snd, '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '24', '-threads', '4', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', to + '.mp4'); print(size(to + '.mp4') if q.returncode == 0 else q.stderr[-400:])
        vb = int(8600 * 8 / (secs + late) - 48); log = src + f'/pass{n}'; a = ['-i', to + '.mp4', '-vf', 'fps=12,scale=960:540', '-c:v', 'libx264', '-preset', 'medium', '-threads', '4', '-b:v', f'{vb}k', '-passlogfile', log]
        ff(*a, '-pass', '1', '-an', '-f', 'null', '-'); q = ff(*a, '-pass', '2', '-c:a', 'aac', '-b:a', '48k', '-ac', '1', '-movflags', '+faststart', to + '-small.mp4'); print(size(to + '-small.mp4') if q.returncode == 0 else q.stderr[-400:], vb, 'kbit picture; sound begins', round(late, 2), 's in')
