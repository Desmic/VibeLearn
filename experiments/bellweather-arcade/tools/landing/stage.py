# Stage one task's hunks of a file that several tasks have edited (many workers share one checkout and mark every
# line they change "(task XX1)"). Run from the repo root:
#   PYTHONIOENCODING=utf-8 python experiments/bellweather-arcade/tools/landing/stage.py <TASK> dry|go <file under the game folder> ...
# "dry" lists each file's hunks by whose marks they carry; "go" puts into the index HEAD's copy of the file plus only the
# hunks that carry <TASK>'s mark, applied exactly (no git apply, no stash). The working tree is never touched.
# A hunk with no mark is listed and left out: read it and decide. If ONE LINE carries two tasks' edits, no hunk split
# can part them: write the index blob by hand (git show :path, take the other task's part out, git hash-object -w
# --no-filters, git update-index --cacheinfo). Afterwards prove the staged tree by itself with idx-tsc.sh.
import subprocess,re,sys
B='experiments/bellweather-arcade/'
def git(*a): return subprocess.run(['git',*a],capture_output=True).stdout
def hunks_of(f, base='HEAD'):
    d=git('diff','-U0',base,'--',B+f).decode('utf-8'); return re.split(r'(?m)^(?=@@ )',d)[1:]
def marks(h): return set(re.findall(r'task ([A-Z]+\d)',h)) | set(re.findall(r'\(([A-Z]{2}\d)\)',h))
def stage(f, keep, base='HEAD', dry=False):
    old=git('show',f'{base}:{B}{f}').decode('utf-8').split('\n'); out=[];pos=0;n=0;hs=hunks_of(f,base)
    for h in hs:
        m=re.match(r'@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@',h); os_,ol=int(m.group(1)),int(m.group(2) if m.group(2) is not None else 1)
        if not keep(h): continue
        n+=1; start = os_ if ol==0 else os_-1
        out+=old[pos:start]; pos=start+ol; out+=[l[1:] for l in h.split('\n')[1:] if l.startswith('+')]
    out+=old[pos:]
    if not dry and n:
        import os; os.makedirs('_scratch_review/sup',exist_ok=True); open('_scratch_review/sup/tmp.blob','w',encoding='utf-8',newline='').write('\n'.join(out))
        sha=subprocess.run(['git','hash-object','-w','--no-filters','_scratch_review/sup/tmp.blob'],capture_output=True).stdout.decode().strip()
        subprocess.run(['git','update-index','--cacheinfo',f'100644,{sha},{B}{f}'],check=True)
    return n,len(hs)
if __name__=='__main__':
    task=sys.argv[1]; dry=sys.argv[2]=='dry'
    for f in sys.argv[3:]:
        hs=hunks_of(f); mine=[h for h in hs if task in marks(h)]; other=[h for h in hs if marks(h) and task not in marks(h)]; un=[h for h in hs if not marks(h)]
        print(f, len(hs),'hunks:',task,len(mine),'others',sorted({x for h in other for x in marks(h)}),'unmarked',len(un))
        for h in un[:4]: print('    un:', [l[:120] for l in h.split('\n')[1:3]])
        if not dry: print('    staged', stage(f, lambda h: task in marks(h)))
