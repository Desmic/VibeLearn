# Task MR1: a sheet of stills from mr1-scene.mjs.  python mr1-sheet.py out.jpg cols width dir [t0 t1 [step]] [dir ...]
import sys,glob,os
from PIL import Image,ImageDraw
out,cols,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);a=sys.argv[4:];items=[]
while a:
    d=a.pop(0);lo,hi,st=0,999,1
    if a and a[0].replace('.','').isdigit(): lo=float(a.pop(0));hi=float(a.pop(0))
    if a and a[0].startswith('/'): st=int(a.pop(0)[1:])
    fs=[f for f in sorted(glob.glob(d+'/t*.jpg')) if lo-1e-6<=float(os.path.basename(f)[1:-4])<=hi+1e-6][::st]
    items+=[(f,os.path.basename(d)+' '+os.path.basename(f)[1:-4]) for f in fs]
ims=[]
for f,l in items:
    im=Image.open(f).convert('RGB');h=round(im.height*w/im.width);im=im.resize((w,h));c=Image.new('RGB',(w,h+14));c.paste(im,(0,0));ImageDraw.Draw(c).text((3,h+1),l,fill='white');ims.append(c)
H=ims[0].height;rows=-(-len(ims)//cols);S=Image.new('RGB',(cols*w,rows*H))
for i,c in enumerate(ims):S.paste(c,((i%cols)*w,(i//cols)*H))
S.save(out,quality=88);print(S.size,len(ims))
