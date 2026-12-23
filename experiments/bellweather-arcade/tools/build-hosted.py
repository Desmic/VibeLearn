# Build the claude.ai-hosted copy of the game from out/ (run tools/build.sh first):
# relative paths, no import map, models as base64 text, settings from the #hash.
#   python3 tools/build-hosted.py [--out out] [--dest hosted] [--level city]
# (task PH1) --level city makes the page the new first level (tools/hosted/level.js, level.json) instead of the old painted
# study. Without it the result is what it always was, so a build nobody asked for cannot publish the level.
# The destination folder is EMPTIED first: give it one of its own.
# The hosted shell (tools/hosted/index.html, glb-text.js) is the page claude.ai serves;
# publish the dest folder as an artifact (index.html as the page, the rest as files).
import re,os,shutil,pathlib,json,base64,struct,sys
def arg(k,d):
    return sys.argv[sys.argv.index(k)+1] if k in sys.argv else d
HERE=pathlib.Path(__file__).resolve().parent
out=pathlib.Path(arg('--out',str(HERE.parent/'out'))).resolve(); S=pathlib.Path(arg('--dest',str(HERE.parent/'hosted'))).resolve()
LEVEL=arg('--level','')
if LEVEL not in ('','city'): raise SystemExit('--level: only city')
# (task PH1) UTF-8 and plain line ends whatever the system
def rd(p): return p.read_text(encoding='utf-8')
def wr(p,s): p.write_bytes(s.encode('utf-8'))
keep_index=rd(HERE/'hosted/index.html')
glbtext=rd(HERE/'hosted/glb-text.js')
DIRS=['atelier','crafted-portal','materials','landmarks','characters','kits','props','voice']
if LEVEL:   # (task PH1) every folder the build has, so a new one is never forgotten
    if not (out/'build.json').exists(): raise SystemExit(f'no finished build in {out}')
    DIRS=sorted(d.name for d in out.iterdir() if d.is_dir() and d.name not in ('src','three','tools','draco'))
if S.exists(): shutil.rmtree(S)
S.mkdir(parents=True)
if LEVEL:   # (task PH1) the present page itself (out/index.html), with the level's settings in front of it
    page=rd(out/'index.html')
    def swap(a,b,flags=0):
        global page
        page,n=re.subn(a,lambda m:b,page,count=1,flags=flags)
        if n!=1: raise SystemExit(f'out/index.html has changed: {a} is not in it')
    swap(r'<head>','<head>\n<script>\n'+rd(HERE/'hosted/level.js').replace('__LEVEL__',rd(HERE/'hosted/level.json').strip())+'</script>\n')
    swap(r'<title>.*?</title>','<title>Bellweather \u00b7 The First Words</title>')
    swap(r'<script type="importmap">.*?</script>','',re.S)
    swap(r'href="/style\.css"','href="style.css"')
    # (PH1-R2) the game is started by a call that can answer when it fails (level.js, __vlStart)
    swap(r'<script type="module" src="/src/main\.js"></script>',"<script type=\"module\">__vlStart(import('./src/main.js'),()=>import('./src/lost-screen.js'))</script>")
    if not (out/'src/lost-screen.js').exists(): raise SystemExit('src/lost-screen.js is gone: tools/hosted/level.js shows the game\u2019s monitor from it')
    page=re.sub(r'url\(([\'"]?)/(?!/)',r'url(\1',page)
    if re.search(r'(?:src|href)="/(?!/)',page): raise SystemExit('out/index.html still asks for a file from the root')
    keep_index=page
wr(S/'index.html',keep_index)
for sub in DIRS:
    # (task PH1) the level's voices come from one file, clips.json: the single clips stay behind
    packed=LEVEL and (out/sub/'clips.json').exists()
    if (out/sub).exists(): shutil.copytree(out/sub,S/sub,ignore=shutil.ignore_patterns('*.mp3','lines.json') if packed else None)
if LEVEL:
    for n in ('build.json','PROVENANCE-authored.json'): shutil.copy(out/n,S/n)
shutil.copy(out/'style.css',S/'style.css')
for g in list(S.rglob('*.glb') if LEVEL else S.glob('*/*.glb')):   # (task PH1: at any depth)
    wr(S/(str(g.relative_to(S))+'.b64.txt'),base64.b64encode(g.read_bytes()).decode()); g.unlink()
tb=HERE.parent/'node_modules/three'
def rel(frm,target):
    r=os.path.relpath(target,os.path.dirname(frm)).replace(os.sep,'/'); return r if r.startswith('.') else './'+r
def fiximports(path,s):
    def f(m):
        spec=m.group(3)
        if spec=='three': t=S/'three/build/three.module.js'
        elif spec.startswith('three/addons/'): t=S/'three/examples/jsm'/spec[13:]
        else: return m.group(0)
        return m.group(1)+m.group(2)+rel(str(path),str(t))+m.group(2)
    return re.sub(r"""((?:from|import)\s*)(['"])(three(?:/addons/[^'"]+)?)\2""",f,s)
need=set();queue=[]
def add(p):
    p=p.resolve()
    if p not in need: need.add(p); queue.append(p)
add(tb/'build/three.module.js')
for f in (out/'src').rglob('*.js'):
    s=rd(f)
    for m in re.findall(r"from\s*['\"](three/addons/[^'\"]+)['\"]",s): add(tb/'examples/jsm'/m[13:])
    s=s.replace('location.search','window.__vlSearch')
    s=re.sub(r"(['`\"])/("+'|'.join(DIRS)+")/" if LEVEL else r"(['`])/(atelier|crafted-portal|materials|landmarks|characters|kits|props|voice)/",r"\1\2/",s)
    if not LEVEL:   # (task PH1: the level's models are turned back by the page itself, tools/hosted/level.js)
        s=re.sub(r"loader\.loadAsync\(",r"loadGlbText(loader, ",s)
        s=s.replace("await new GLTFLoader().loadAsync(","await loadGlbText(new GLTFLoader(), ")
    d=S/'src'/f.relative_to(out/'src'); d.parent.mkdir(parents=True,exist_ok=True)
    if 'loadGlbText(' in s: s="import { loadGlbText } from '"+rel(str(d),str(S/'src/glb-text.js'))+"';\n"+s
    wr(d,fiximports(d,s))
if not LEVEL: wr(S/'src/glb-text.js',glbtext.replace(".replace(/\\.gltf\\.json$/, '.glb.b64.txt')",".replace(/\\.glb$/, '.glb.b64.txt')"))
while queue:
    p=queue.pop(); s=rd(p)
    for m in re.findall(r"(?:from|import)\s*['\"]([^'\"]+)['\"]",s):
        if m.startswith('.'): add(p.parent/m)
        elif m=='three': add(tb/'build/three.module.js')
        elif m.startswith('three/addons/'): add(tb/'examples/jsm'/m[13:])
# Draco decoder (pure JS; the host does not serve .wasm) for compressed kits
(S/'draco').mkdir(exist_ok=True); shutil.copy(out/'draco/draco_decoder.js',S/'draco/draco_decoder.js')
for p in need:
    d=S/'three'/p.relative_to(tb); d.parent.mkdir(parents=True,exist_ok=True); wr(d,fiximports(d,rd(p)))
files=sorted(p.relative_to(S).as_posix() for p in S.rglob('*') if p.is_file() and p.name!='index.html')
wr(S/'files.json',json.dumps(files,indent=0))  # the list to publish next to index.html
print(len(files))
# guard: every relative import in the hosted copy must resolve (a missing file
# makes the hosted game hang on "could not start")
bad=[(str(f.relative_to(S)),m) for f in S.rglob('*.js') for m in re.findall(r"(?:from|import)\s*['\"](\.[^'\"]+)['\"]",f.read_text(encoding='utf-8',errors='ignore')) if not (f.parent/m).resolve().exists()]
if bad: raise SystemExit(f'hosted build has unresolved imports: {bad[:5]}')
if LEVEL:   # (task PH1) how big it is; the crowd's lighter bodies (-low, -far) are counted apart until something loads them
    mb=lambda ps: f'{len(ps)} files, {sum(p.stat().st_size for p in ps)/1e6:.1f} MB'
    every=[p for p in S.rglob('*') if p.is_file()]
    print('the first level:',mb(every),'in',S)
    print('  of these, -low and -far people:',mb([p for p in every if p.parent.name=='characters' and re.search(r'-(low|far)\.',p.name)]))
