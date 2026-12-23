# (task SV1) Coming back: the lines that join src/run/resume.ts, src/city/play-return.ts and src/run/keeping.ts to the level. Into a BUILD COPY only.
#   python sv1-wire.py <copy>/src [--check]      --check: looks for every place and writes nothing
# Runs last (after MI1, RD1, FT1, JG1, HN1, FG1, TQ1). Every place is looked for first, in memory; if one is not there exactly once, ALL the missing
# ones are named and nothing is written. The anchors are short, and whole new lines are put in where that is possible, so other tasks' marks may stand beside them.
import sys, pathlib, re
src = pathlib.Path(sys.argv[1]).resolve(); check = '--check' in sys.argv
if '_scratch_review' not in str(src): sys.exit('sv1-wire: this is not a build copy: ' + str(src))
text, crlf, count, bad = {}, {}, {}, []
M = '   // (task SV1)'
def load(name):
    if name in text: return text[name] is not None
    p = src / name
    if not p.exists(): bad.append(f'{name}: no such file'); text[name] = None; return False
    b = p.read_bytes().decode('utf-8'); crlf[name] = b.count('\r\n') > b.count('\n') / 2; text[name] = b.replace('\r\n', '\n')
    # (the tag as a call or an edit, not merely the word: other tasks' comments name SV1)
    if '(task SV1)' in text[name]: bad.append(f'{name}: is wired already')
    return True
def swap(name, old, new):
    if not load(name): return
    n = text[name].count(old)
    if n != 1: bad.append(f'{name}: found {n} times, wanted 1: {old[:140]!r}'); return
    text[name] = text[name].replace(old, new); count[name] = count.get(name, 0) + 1
def after(name, find, line):
    """a whole new line after the one line that matches `find`"""
    if not load(name): return
    hits = [i for i, l in enumerate(text[name].split('\n')) if re.search(find, l)]
    if len(hits) != 1: bad.append(f'{name}: {len(hits)} lines, wanted 1: {find!r}'); return
    L = text[name].split('\n'); L.insert(hits[0] + 1, line); text[name] = '\n'.join(L); count[name] = count.get(name, 0) + 1

# ── the play (QM1's lines) ──
n = 'city/play-ctx.ts'
swap(n, 'export interface Thing { id: number; word: string;', 'export interface Thing { id: number; word: string; said?: string; /* (task SV1) what would make it again */')
n = 'city/play-making.ts'
after(n, r'^  (readonly )?lastMade: Thing \| null;', '  /** what is being said just now, for the things it makes */ saying: string;' + M)
after(n, r'^  let lastMade: Thing \| null = null', "  let saying = '';" + M)
after(n, r'^    const words = freeWords\(o\.spec, text\), content = words\.filter', "    saying = content.join(' ');" + M)
swap(n, 'gone: false, label', 'gone: false, said: saying /* (task SV1) */, label')
swap(n, 'get lastMade() { return lastMade; },', 'get lastMade() { return lastMade; }, /* (task SV1) */ get saying() { return saying; }, set saying(v) { saying = v; },')
after('city/play-rows.ts', r'^    const r = readRow\(row\); \$\.sayGen\+\+;', "    $.saying = row.filter(p => p.kind !== 'moment').map(p => p.word).join(' ');" + M)
n = 'city/play.ts'
after(n, r"^import \{ buildRows, type PlayRows \} from './play-rows';", "import { putBack, putBackThings } from './play-return';" + M)
after(n, r"^import \{ putBack, putBackThings \}", "import type { KeptThing, Standing } from '../run/keeping';" + M)
after(n, r'^  const engine = createNgram\(2\);', '  const heard: string[] = [], read0 = engine.read; engine.read = (line, weight) => { heard.push(line); return read0.call(engine, line, weight); };' + M + ' what his engine has read, for the save')
swap(n, '({ word: t.word, kind: t.kind,', '({ word: t.word, said: t.said, /* (task SV1) */ kind: t.kind,')
after(n, r'^    get met\(\) \{ return \[\.\.\.met\]; \}', '    get metCount() { return metCount; }, get heard() { return heard; }, putBack: (s: Standing) => putBack($, s), putBackThings: (k: KeptThing[]) => putBackThings($, k),' + M)

# ── the run ──
n = 'run/run-ctx.ts'
after(n, r"^import type \{ RunMorning \} from './morning';", "import type { RunResume } from './resume';" + M)
if load(n):
    t2, k = re.subn(r'(export interface RunCtx extends [^{]*?) \{\}', r'\1, RunResume /* (task SV1) */ {}', text[n])
    if k == 1: text[n] = t2; count[n] = count.get(n, 0) + 1
    else: bad.append(f'{n}: RunCtx: found {k} times, wanted 1')
n = 'first-run.ts'
after(n, r"^import \{ buildMorning, type RunMorning \} from './run/morning';", "import { buildComingBack, type RunResume } from './run/resume';" + M)
after(n, r'^  expose<RunEarly>\(\$, buildEarly\(\$\)\);', '  expose<RunResume>($, buildComingBack($));' + M + ' run/resume.ts')
after(n, r"^      if \(from === 'gate'\) \{", '      $.keepFrom(from);' + M + " ('back': Continue)")
after(n, r'^      \$\.tickEarly\(\);', '      $.tickBack(dt);' + M)
after(n, r'^    come: \$\.come,$', '    /** "Back to safe ground" */ safeSpot: () => $.safeSpot(), /** he leaves by a menu: true when his place has been written */ keepNow: () => $.keepNow(),' + M)

# ── the story: Continue on the level, and its safe ground ──
n = 'story.ts'
after(n, r'^    safeSpot\(\): \[number, number, number\]', "      if (run && beat === 'run') return run.safeSpot();" + M)
after(n, r'^    interrupt\(\) \{', "    /** Continue on the first level: its own save, no film */ resumeLevel() { if (!run) return; beat = 'run'; run.start('back'); }, keepNow: () => !!run && run.keepNow()," + M)

# ── the title ──
n = 'title-first.ts'
swap(n, "import { save, PLACE } from './save';", "import { savedGame, straightBack, type Checkpoint } from './save';" + M)
swap(n, "&& P.get('titlelab') !== '0' &&", "&& P.get('titlelab') !== '0' && !straightBack.asked /* (task SV1) a change of quality goes straight back into play */ &&")
swap(n, "resume: (at: NonNullable<ReturnType<typeof save.loadVerified>>['at']) => void;", 'resume: (at: Checkpoint | null) => void; /* (task SV1) null: the first level\'s own save */')
swap(n, 'const saved = save.loadVerified();', 'const saved = savedGame(); /* (task SV1) */')
swap(n, 'resume: saved ? PLACE[saved.at] : null,', 'resume: saved ? saved.name : null, /* (task SV1) */')
swap(n, 'act(g => { if (saved) g.resume(saved.at); lab.lifted(); });', 'act(g => lab.lifted(() => { if (saved) g.resume(saved.at); })); /* (task SV1, FS1-R13) */')

# ── main.ts, last ──
n = 'main.ts'
after(n, r"^import \{ save, PLACE \} from './save';", "import { levelRun, savedGame, straightBack } from './save';" + M)
swap(n, "document.title='Bellweather — conservatory study';", "document.title=levelRun()?'Bellweather · The First Words':'Bellweather — conservatory study';/* (task SV1, PH1-R5) */")
after(n, r'^renderer\.info\.autoReset=false;', '(window as any).__vlShadowRedraw=()=>{renderer.shadowMap.needsUpdate=true};' + M + ' (AS1-R5) one redraw of the shadows, asked for when a standing thing is made, changed or gone')
swap(n, "if(gfx.choice===value&&value!=='auto')return;saveChoice(value);", "if(gfx.choice===value&&value!=='auto')return;if(!title?.active&&story?.keepNow())straightBack.ask();/* (task SV1) */saveChoice(value);")
swap(n, "toTitle.addEventListener('click',()=>goTo({}));", "toTitle.addEventListener('click',()=>{story?.keepNow();/* (task SV1) */goTo({})});")
swap(n, 'if(hintDone||title?.active)return;', 'if(hintDone||title?.active||levelRun()/* (task SV1) no card over the play: the way to the fast card is in Settings */)return;')
swap(n, "u.searchParams.set('auto','measure');location.replace(u.toString())}await new Promise(()=>{})}}}", "u.searchParams.set('auto','measure');if(u.href===location.href)location.reload();else/* (task SV1, PH1-R18) */ location.replace(u.toString())}await new Promise(()=>{})}}}")
swap(n, "u.searchParams.set('auto',bench.tier);location.replace(u.toString())}", "u.searchParams.set('auto',bench.tier);if(u.href===location.href)location.reload();else/* (task SV1, PH1-R18) */ location.replace(u.toString())}")
swap(n, "announce('Returned to the landing.')", "announce(levelRun()?'Back to safe ground.':'Returned to the landing.')/* (task SV1) */")
if load(n):   # before the wait for the place
    a = "if(paintedStudy&&!paintedParams.get('capture'))await Promise.race([Promise.all([(city as any)?.ready"
    swap(n, a, "if(levelRun()&&(city as any)?.ready)void(city as any).ready.then((s:unknown)=>{if(s===null&&!drawn)couldNotLoad()});   // (task SV1, PH1-D5) a city that did not come says so, while the page still loads\n" + a)
swap(n, " if(t){const el=document.createElement('div');el.className='gpu-toast'", " if(t&&!levelRun()/* (task SV1) */){const el=document.createElement('div');el.className='gpu-toast'")
swap(n, "&&paintedParams.get('title')!=='0'&&!paintedParams.get('capture')){const saved=save.loadVerified();", "&&paintedParams.get('title')!=='0'&&!paintedParams.get('capture')&&!straightBack.asked/* (task SV1) */){const saved=savedGame();/* (task SV1) */")
if load(n):   # Start leaves the level's save and the old story's alone; Continue knows which it is
    t = text[n]; k = t.count('save.clear();story.start()'); r = t.count('resume:at=>{story.titleView(false);story.start(at)}'); c = t.count('if(saved)story.start(saved.at)'); p = t.count('resume:saved?PLACE[saved.at]:null')
    e = len(re.findall(r'\}\)\}\}else story\?\.start\(\);', t))
    if (k, r, c, p, e) != (2, 1, 1, 1, 1): bad.append(f'{n}: the title: Start {k} (2), Continue {r} (1), {c} (1), its name {p} (1), no title {e} (1)')
    else:
        t = t.replace('save.clear();story.start()', 'if(!levelRun())save.clear();/* (task SV1) */story.start()')
        t = t.replace('resume:at=>{story.titleView(false);story.start(at)}', 'resume:at=>{story.titleView(false);if(at)story.start(at);else story.resumeLevel()/* (task SV1) */}')
        t = t.replace('if(saved)story.start(saved.at)', 'if(saved?.at)story.start(saved.at);else if(saved)story.resumeLevel()/* (task SV1) */')
        t = t.replace('resume:saved?PLACE[saved.at]:null', 'resume:saved?saved.name:null/* (task SV1) */')
        t = t.replace('})}}else story?.start();', '})}}else if(story&&straightBack.asked){straightBack.done();story.resumeLevel()}/* (task SV1) */else story?.start();')
        text[n] = t.replace("import { save, PLACE } from './save';", "import { save } from './save';"); count[n] = count.get(n, 0) + 5

# ── the tab's name before any script runs: only the page for the level has it from main.ts, so the page's own title is the game's ──
page = src.parent / 'index.html'
html = page.read_bytes().decode('utf-8') if page.exists() else ''
if page.exists() and html.count('<title>Bellweather — arcade study</title>') != 1: bad.append('index.html: its title is not there once')

if bad: print('sv1-wire: NOTHING WRITTEN. ' + str(len(bad)) + ' not found as wanted:'); print('\n'.join('  ' + b for b in bad)); sys.exit(1)
if not check:
    for name, t in text.items(): (src / name).write_bytes((t.replace('\n', '\r\n') if crlf[name] else t).encode('utf-8'))
    if page.exists(): page.write_bytes(html.replace('<title>Bellweather — arcade study</title>', '<title>Bellweather · The First Words</title>').encode('utf-8'))
print('sv1-wire: ' + ('every place found, nothing written' if check else 'wired') + ': ' + ', '.join(f'{k} {v}' for k, v in count.items()) + (', index.html 1' if page.exists() else '. THIS COPY HAS NO index.html: its title stays for whoever has the page'))
