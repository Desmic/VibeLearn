# Stand-in for `node tools/voice.mjs --encode` on a machine without ffmpeg (21 Dec 2026): encodes named masters
# (authoring/voice/<key>.wav) into the game's clips (public/voice/<key>.mp3) and adds them to the manifest.
# The same steps by hand: ends trimmed (-48 dB), pauses over 0.42 s shortened to 0.42 s, the speaker's pace from the
# cast (pitch kept), level matched to that speaker's existing clips (a soft ceiling at -2 dB), mono 24 kHz MP3.
# It is NOT ffmpeg's loudnorm: when ffmpeg is available run `node tools/voice.mjs --reencode --only <speaker>` instead.
#   <python with soundfile, librosa, numpy> tools/voice-encode-py.py <key> [<key> ...]
import sys, json, os, io
import numpy as np, soundfile as sf, librosa
HERE = os.path.dirname(os.path.abspath(__file__)); G = os.path.dirname(HERE)
DIR = os.path.join(G, 'public', 'voice'); MASTERS = os.path.join(G, 'authoring', 'voice')
lines = {l['key']: l for l in json.load(open(os.path.join(DIR, 'lines.json'), encoding='utf-8'))['lines']}
manp = os.path.join(DIR, 'manifest.json'); man = json.load(open(manp, encoding='utf-8'))
SR = 24000
def db(x): return 20 * np.log10(np.maximum(x, 1e-9))
def env(y, win=480): return np.sqrt(np.convolve(y * y, np.ones(win) / win, mode='same'))
def active_rms(y): e = env(y); a = y[e > 10 ** (-42 / 20)]; return float(np.sqrt(np.mean(a * a))) if len(a) else 0.0
def trim(y):
    e = env(y); on = np.where(e > 10 ** (-48 / 20))[0]
    if not len(on): return y
    y = y[max(0, on[0] - int(.04 * SR)): min(len(y), on[-1] + int(.08 * SR))]
    e = env(y); quiet = e < 10 ** (-42 / 20); out = []; i = 0; cap = int(.42 * SR)
    while i < len(y):
        if quiet[i]:
            j = i
            while j < len(y) and quiet[j]: j += 1
            out.append(y[i:j] if j - i <= cap else np.concatenate([y[i:i + cap // 2], y[j - cap // 2:j]])); i = j
        else:
            j = i
            while j < len(y) and not quiet[j]: j += 1
            out.append(y[i:j]); i = j
    return np.concatenate(out)
def speaker_level(speaker):
    vals = []
    for k, c in man['clips'].items():
        if c.get('speaker') == speaker and os.path.exists(os.path.join(DIR, c['file'])):
            y, sr = sf.read(os.path.join(DIR, c['file']), dtype='float32'); y = y if y.ndim == 1 else y.mean(1); r = active_rms(y)
            if r > 0: vals.append(r)
        if len(vals) >= 12: break
    return float(np.median(vals)) if vals else 10 ** (-20 / 20)
for key in sys.argv[1:]:
    l = lines[key]; y, sr = sf.read(os.path.join(MASTERS, key + '.wav'), dtype='float32'); y = y if y.ndim == 1 else y.mean(1)
    if sr != SR: y = librosa.resample(y, orig_sr=sr, target_sr=SR)
    y = trim(y); tempo = float(l.get('tempo') or 1)
    if abs(tempo - 1) > 1e-3: y = librosa.effects.time_stretch(y, rate=tempo)
    target = speaker_level(l['speaker']); r = active_rms(y); g = target / r if r > 0 else 1
    C = 10 ** (-2 / 20); y = y * g
    if float(np.max(np.abs(y))) > C: y = np.where(np.abs(y) > .6 * C, np.sign(y) * (.6 * C + .4 * C * np.tanh((np.abs(y) - .6 * C) / (.4 * C))), y)   # a soft ceiling: one loud consonant must not hold the whole line down
    y = y.astype('float32')
    out = os.path.join(DIR, key + '.mp3'); sf.write(out, y, SR, format='MP3', subtype='MPEG_LAYER_III')
    dur = round(len(y) / SR, 2); man['clips'][key] = {'file': key + '.mp3', 'dur': dur, 'speaker': l['speaker']}
    print(f"{key} {l['speaker']:9} {dur:5.2f}s tempo {tempo} level {db(active_rms(y)):.1f} dB (speaker {db(target):.1f}) peak {db(float(np.max(np.abs(y)))):.1f} dB {os.path.getsize(out)} bytes  {l['text'][:50]}")
open(manp, 'w', encoding='utf-8', newline='\n').write(json.dumps(man, indent=1, ensure_ascii=False) + '\n')
