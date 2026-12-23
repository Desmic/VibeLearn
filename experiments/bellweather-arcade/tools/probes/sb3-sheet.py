# Task SB3: python tools/probes/sb3-sheet.py <run dir> <out.jpg> <cols> <width> <name parts, comma> : the stills whose names hold a part, on one sheet
import sys,glob,os
from PIL import Image,ImageDraw
d,out,cols,w,parts=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]),sys.argv[5].split(',')
fs=[f for f in sorted(glob.glob(d+'/s-*'),key=lambda f:int(os.path.basename(f).split('-')[1])) if any(p in os.path.basename(f) for p in parts)]
ims=[]
for f in fs:
    im=Image.open(f).convert('RGB');im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS);ImageDraw.Draw(im).text((3,3),os.path.basename(f)[:46],fill='yellow',stroke_width=2,stroke_fill='black');ims.append(im)
H=max(i.height for i in ims);S=Image.new('RGB',(cols*w,-(-len(ims)//cols)*H))
for i,c in enumerate(ims):S.paste(c,((i%cols)*w,(i//cols)*H))
S.save(out,quality=88);print(len(ims),S.size)
