# (task VZ1) Acts lines with the open voice-design model on the owner's card, one speaker one voice. tools/voice-open.mjs writes the job and says how.
#   <tts venv>\python tools/voice-open.py act  <job.json> [--seconds 440] [--dry]   on the card, inside a hold (tools/lock.mjs); a cut run is run again
#   <tts venv>\python tools/voice-open.py pick <job.json> [--take key=n,key=n]      on the processor: trims, measures, picks a take a line, writes the masters
#   <tts venv>\python tools/voice-open.py likeness <Speaker> <his clips folder> <another voice's folder> ...   makes anchors/<Speaker>.likeness.json
# The voice is held by an ANCHOR (authoring/voice/anchors/<Speaker>.pt: the sound codes and the words of one designed reference). The design model is
# given the description, the line's direction AND those codes to go on from. The package's own calls offer one or the other: the direction alone gives a new
# person every line, the small clone model takes no direction (measured in TASK-VZ1-NOTES.md). A speaker without an anchor is designed line by line, as before.
# job: { voices: { Zip: { desc, anchor? } }, lines: [{ key, speaker, text, direction, takes, slow, loud }] }. Takes: authoring/voice/takes/<key>-<n>.wav
import os, sys, json, time, glob, ctypes, re, subprocess
GAME = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); REPO = os.path.dirname(os.path.dirname(GAME))
T = os.path.join(REPO, 'assets', 'third-party', 'tts'); M = os.path.join(GAME, 'authoring', 'voice'); TAKES = os.path.join(M, 'takes'); SR = 24000
os.environ.update(HF_HOME=os.path.join(T, 'hf'), TEMP=os.path.join(T, 'tmp'), TMP=os.path.join(T, 'tmp'), HF_HUB_OFFLINE='1', TRANSFORMERS_OFFLINE='1')   # from disk only
opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
snap = lambda n: glob.glob(os.path.join(T, 'hf', 'hub', 'models--Qwen--' + n, 'snapshots', '*'))[0]
take = lambda l, n: os.path.join(TAKES, f'{l["key"]}-{n}.wav')
START = time.time()
def say(*a):
    s = ' '.join(map(str, (time.strftime('%H:%M:%S'),) + a)); print(s, flush=True)
    with open(os.path.join(TAKES, 'act.log'), 'a', encoding='utf-8') as f: print(s, file=f)
def commit():   # GB of memory Windows can still promise
    class S(ctypes.Structure): _fields_ = [('l', ctypes.c_ulong), ('load', ctypes.c_ulong)] + [(n, ctypes.c_ulonglong) for n in ('tp', 'ap', 'tpf', 'apf', 'tv', 'av', 'ex')]
    m = S(); m.l = ctypes.sizeof(S); ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(m)); return m.apf / 2**30

def act(job):
    os.makedirs(TAKES, exist_ok=True); limit = float(opt('--seconds', 440))
    todo = [(n, l) for l in job['lines'] for n in range(1, l.get('takes', 2) + 1) if not os.path.exists(take(l, n))]
    for l in job['lines']: v = job['voices'][l['speaker']]; assert l['text'] and v['desc'] and (not v.get('anchor') or os.path.exists(os.path.join(M, v['anchor']))), l
    assert os.path.exists(os.path.join(snap('Qwen3-TTS-12Hz-1.7B-VoiceDesign'), 'model.safetensors'))
    print(len(job['lines']), 'lines,', len(todo), 'takes to make'); 
    if '--dry' in sys.argv or not todo: return
    t0 = time.time()
    while commit() < 12 and time.time() - t0 < 60: time.sleep(3)
    if commit() < 12: say('STOPPED: only %.1f GB of commit free (12 needed), nothing loaded' % commit()); sys.exit(3)
    import torch, soundfile as sf
    from qwen_tts import Qwen3TTSModel
    m = Qwen3TTSModel.from_pretrained(snap('Qwen3-TTS-12Hz-1.7B-VoiceDesign'), device_map='cuda:0', dtype=torch.bfloat16); say('model loaded; %.1f GB of commit free' % commit())
    m.model.generate_speaker_prompt = lambda p: p['ref_spk_embedding']   # this model has no speaker vector: the codes alone hold the voice
    anchors = {s: torch.load(os.path.join(M, v['anchor']), weights_only=True) if v.get('anchor') else None for s, v in job['voices'].items()}
    def ins(n, l):   # the direction last; a very short line is hurried by the model, so all its takes but the second are asked to go slowly
        d = job['voices'][l['speaker']]['desc'] + (' For this line: ' + l['direction'] if l.get('direction') else ''); return d + (', slowly, unhurried' if l.get('slow') and n != 2 else '') + ('.' if l.get('direction') else '')
    todo.sort(key=lambda x: (l_order(x[1]), 0 if x[0] == 1 else 2 if x[1].get('starter') else 1, bool(anchors[x[1]['speaker']]), len(x[1]['text']))); cap = 9; i = 0   # every line's first take, the fixed lines' others, then the starter words'; alike lengths together
    while i < len(todo):
        if time.time() - START > limit: say('time is up,', len(todo) - i, 'takes left: run the same job again'); break
        has = bool(anchors[todo[i][1]['speaker']]); b = [todo[i]]; i += 1; t0 = time.time()
        while i < len(todo) and len(b) < 4 and bool(anchors[todo[i][1]['speaker']]) == has: b.append(todo[i]); i += 1
        seed = int(b[0][1]['key'], 16) % 100000 + b[0][0]; torch.manual_seed(seed); torch.cuda.manual_seed_all(seed); extra = {}; refs = [None] * len(b)
        if has:
            A = [anchors[l['speaker']] for _, l in b]; refs = [a['codes'].to(m.device) for a in A]
            extra = dict(ref_ids=[m._tokenize_texts([m._build_ref_text(a['text'])])[0] for a in A], voice_clone_prompt=dict(ref_code=refs, ref_spk_embedding=[None] * len(b), x_vector_only_mode=[False] * len(b), icl_mode=[True] * len(b)))
        with torch.no_grad():
            codes, _ = m.model.generate(input_ids=m._tokenize_texts([m._build_assistant_text(l['text']) for _, l in b]), instruct_ids=[m._tokenize_texts([m._build_instruct_text(ins(n, l))])[0] for n, l in b],
                languages=['English'] * len(b), non_streaming_mode=True, **extra, **m._merge_generate_kwargs(max_new_tokens=int(cap * 12.5)))
            wavs, sr = m.model.speech_tokenizer.decode([{'audio_codes': c if r is None else torch.cat([r, c])} for c, r in zip(codes, refs)])
        for (n, l), w, c, r in zip(b, wavs, codes, refs):
            if r is not None: w = w[int(len(r) / (len(r) + len(c)) * len(w)):]
            sf.write(take(l, n), w, sr, subtype='PCM_16')
        say(f'{len(b)} takes in {time.time() - t0:.0f} s, card {torch.cuda.max_memory_allocated() / 2**20:.0f} MiB:', ' / '.join(f'{l["text"]} #{n}' for n, l in b))
    say('done in %.0f s' % (time.time() - START))
l_order = lambda l: l.get('order', 1)   # what is said first in the story is made first

# ── the processor's half: numbers without ears ──
def tools():
    import numpy as np, soundfile as sf, librosa, torch
    from safetensors import safe_open
    from qwen_tts.core.models.modeling_qwen3_tts import Qwen3TTSSpeakerEncoder, mel_spectrogram
    from qwen_tts.core.models.configuration_qwen3_tts import Qwen3TTSConfig
    torch.set_num_threads(3); b = snap('Qwen3-TTS-12Hz-0.6B-Base'); enc = Qwen3TTSSpeakerEncoder(Qwen3TTSConfig.from_pretrained(b).speaker_encoder_config).float().eval()
    with safe_open(os.path.join(b, 'model.safetensors'), 'pt') as f: enc.load_state_dict({k[16:]: f.get_tensor(k).float() for k in f.keys() if k.startswith('speaker_encoder.')})
    db = lambda x: 20 * np.log10(np.maximum(x, 1e-6))
    def vec(x):
        if len(x) < SR // 2: x = np.pad(x, (0, SR // 2))
        with torch.no_grad(): e = enc(mel_spectrogram(torch.from_numpy(x).unsqueeze(0), n_fft=1024, num_mels=128, sampling_rate=SR, hop_size=256, win_size=1024, fmin=0, fmax=12000).transpose(1, 2))[0].numpy()
        return e / np.linalg.norm(e)
    def read(p):
        w, sr = sf.read(p, dtype='float32'); assert sr == SR; d = db(librosa.feature.rms(y=w, frame_length=720, hop_length=240)[0]); on = np.where(d > max(d.max() - 40, -56))[0]
        a, b = on[0] * 240, min(len(w), (on[-1] + 1) * 240); x = w[max(0, a - 1440):min(len(w), b + 4320)].copy(); x[:240] *= np.linspace(0, 1, 240); x[-240:] *= np.linspace(1, 0, 240); s = w[a:b]
        f, _, _ = librosa.pyin(s, fmin=65, fmax=500, sr=SR, frame_length=1536, hop_length=240); f = f[~np.isnan(f)]
        return x, s, dict(speech=round(len(s) / SR, 2), f0=int(np.median(f)) if len(f) else 0, top=int(np.percentile(f, 90)) if len(f) else 0, rms=round(float(db(np.sqrt(np.mean(s ** 2)))), 1), peak=round(float(db(np.abs(w).max())), 1))
    return np, sf, librosa, vec, read
def whose(np, L, v): c = {k: np.array(x) for k, x in L['voices'].items()}; x = v - np.array(L['mean']); return {k: float(x @ y / np.linalg.norm(x) / np.linalg.norm(y)) for k, y in c.items()}
def likeness():
    np, sf, _, vec, read = tools(); who, dirs = sys.argv[2], sys.argv[3:]; V = {}
    for i, d in enumerate(dirs): V[who if i == 0 else f'other{i}'] = {os.path.basename(p): vec(read(p)[1]) for p in sorted(glob.glob(os.path.join(d, '*.wav')))}
    def build(skip): S = {k: np.mean([x for n, x in g.items() if not skip(n)], 0) for k, g in V.items()}; m = np.mean(list(S.values()), 0); return dict(mean=m.tolist(), voices={k: (x - m).tolist() for k, x in S.items()})
    ok = n = 0
    for k, g in V.items():   # tried on the clips themselves, each line's own words left out of the voices it is tried against
        for f, x in g.items(): s = whose(np, build(lambda q: q.split('-')[0] == f.split('-')[0]), x); ok += max(s, key=s.get) == k; n += 1
    out = build(lambda q: False); out = dict(mean=[round(x, 5) for x in out['mean']], voices={k: [round(x, 5) for x in v] for k, v in out['voices'].items()})
    json.dump(out, open(os.path.join(M, 'anchors', who + '.likeness.json'), 'w')); print(f'{who}: {ok} of {n} clips given to the right voice')

HEAR = r'''param($list, $out)
Add-Type -AssemblyName System.Speech; $j = Get-Content $list -Raw -Encoding UTF8 | ConvertFrom-Json; $res = @()
foreach ($c in $j.clips) { $e = New-Object System.Speech.Recognition.SpeechRecognitionEngine([Globalization.CultureInfo]'en-US'); $ch = New-Object System.Speech.Recognition.Choices; foreach ($t in $j.choices) { $ch.Add([string]$t) }
  $gb = New-Object System.Speech.Recognition.GrammarBuilder($ch); $gb.Culture = $e.RecognizerInfo.Culture; $e.LoadGrammar((New-Object System.Speech.Recognition.Grammar($gb))); $e.SetInputToWaveFile($c.wav); $txt = ''
  try { $r = $e.Recognize(); if ($null -ne $r) { $txt = $r.Text } } catch { }; $res += [pscustomobject]@{ id = $c.id; heard = $txt }; $e.Dispose() }
[IO.File]::WriteAllText($out, (ConvertTo-Json @($res)))'''
plain = lambda s: re.sub(r'\s+', ' ', re.sub(r'[…“”.,!?—]', ' ', s).replace('’', "'")).strip().lower()
def pick(job):
    np, sf, librosa, vec, read = tools(); R = []; tmp = os.path.join(TAKES, 'hear'); os.makedirs(tmp, exist_ok=True); L = {}
    for s in job['voices']: p = os.path.join(M, 'anchors', s + '.likeness.json'); L[s] = json.load(open(p)) if os.path.exists(p) else None
    forced = dict(x.split('=') for x in opt('--take', '').split(',') if x)
    for l in job['lines']:
        for n in range(1, 10):
            if not os.path.exists(take(l, n)): continue
            x, s, r = read(take(l, n)); r.update(l=l, n=n, x=x, words=len(re.findall(r"[A-Za-z’']+", l['text']))); r['wps'] = round(r['words'] / r['speech'], 1)
            if L[l['speaker']]: w = whose(np, L[l['speaker']], vec(s)); r['own'] = round(w[l['speaker']], 2); r['his'] = max(w, key=w.get) == l['speaker']
            else: r['own'], r['his'] = 0, True
            r['wav'] = os.path.join(tmp, f'{l["key"]}-{n}.wav'); y = librosa.resample(np.concatenate([np.zeros(8000, 'float32'), x * min(8, .5 / np.abs(x).max()), np.zeros(12000, 'float32')]), orig_sr=SR, target_sr=16000); sf.write(r['wav'], y, 16000, subtype='PCM_16'); R.append(r)
    ps, lj, oj = (os.path.join(tmp, f) for f in ('hear.ps1', 'in.json', 'out.json')); open(ps, 'w', encoding='utf-8-sig').write(HEAR)
    json.dump(dict(choices=sorted({plain(l['text']) for l in job['lines']}), clips=[dict(id=f'{r["l"]["key"]}-{r["n"]}', wav=r['wav']) for r in R]), open(lj, 'w'))
    subprocess.run(['powershell.exe', '-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', ps, lj, oj]); H = {h['id']: h['heard'] for h in json.load(open(oj, encoding='utf-8'))}
    rows = []
    for l in job['lines']:
        g = [r for r in R if r['l'] is l]
        if not g: print('NO TAKE', l['key'], l['text']); continue
        for r in g:
            r['right'] = H.get(f'{l["key"]}-{r["n"]}', '').strip().lower() == plain(l['text']); r['bad'] = [w for w, no in (('not his voice', not r['his']), ('words not matched', not r['right']), ('clips', r['peak'] > -.1), ('hurried', r['wps'] > 5.5), ('drags', r['wps'] < 1)) if no]
            # his voice and the right words first; then a call is the take that acts (its pitch and its reach), a short line the slower, the rest the nearer to an easy pace
            r['score'] = -3 * (not r['his']) - 2 * (not r['right']) - 3 * (r['peak'] > -.1) - .7 * ('hurried' in r['bad']) - .7 * ('drags' in r['bad']) + (r['top'] / 200 if l.get('loud') else min(r['speech'], 2) * .5 if l.get('slow') else -abs(r['wps'] - 3) * .3 + r['own'] * .5)
        b = next((r for r in g if str(r['n']) == forced.get(l['key'])), max(g, key=lambda r: r['score'])); sf.write(os.path.join(M, l['key'] + '.wav'), b['x'], SR, subtype='PCM_16')
        for r in sorted(g, key=lambda r: r is not b): print('*' if r is b else ' ', l['key'], r['n'], f"{r['speech']:5.2f}s {r['wps']:4.1f}w/s f0 {r['f0']:3} top {r['top']:3} {r['rms']:5.1f}dB pk {r['peak']:5.1f} own {r['own']:5.2f}", l['text'], '|', ', '.join(r['bad']))
        rows.append(dict(key=l['key'], text=l['text'], take=b['n'], **{k: b[k] for k in ('speech', 'wps', 'f0', 'top', 'rms', 'peak', 'own', 'bad')}))
    json.dump(rows, open(os.path.join(TAKES, 'picked.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1); print(len(rows), 'masters written;', sum(bool(r['bad']) for r in rows), 'with a mark against them')

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if sys.argv[1] == 'likeness': likeness()
    else: {'act': act, 'pick': pick}[sys.argv[1]](json.load(open(sys.argv[2], encoding='utf-8')))
