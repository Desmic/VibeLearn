# Task SN2: carry the lines marked "(task SN2)" of story.ts and first-run.ts into a copy that holds an older src:
# python sn2-marked.py <game> <copy>. Each marked line replaces the copy's line most like it (and must be much like it).
import sys, difflib, re
bare = lambda x: re.sub(r'/\*.*?\*/|(?<!:)//.*', '', x).strip()
G, D = sys.argv[1:]
for f in ('src/story.ts', 'src/first-run.ts'):
    a = open(f'{G}/{f}', encoding='utf-8', newline='').read().split('\n'); b = open(f'{D}/{f}', encoding='utf-8', newline='').read().split('\n')
    for l in (x for x in a if '(task SN2)' in x):
        i = max(range(len(b)), key=lambda i: difflib.SequenceMatcher(None, bare(b[i]), bare(l), autojunk=False).quick_ratio() if abs(len(bare(b[i])) - len(bare(l))) < 80 else 0); r = difflib.SequenceMatcher(None, bare(b[i]), bare(l), autojunk=False).ratio()
        print(f, i + 1, round(r, 2)); 
        if r < .6: sys.exit(f'no line like: {l[:80]}')
        b[i] = l
    open(f'{D}/{f}', 'w', encoding='utf-8', newline='').write('\n'.join(b))
