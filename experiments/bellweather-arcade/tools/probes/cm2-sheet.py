# Task CM2: a sheet of a walk's stills between two moments of the game's clock. python tools/probes/cm2-sheet.py <run dir> <out.jpg> <t0> <t1> [every s] [cols] [width]
import sys,glob,re
from PIL import Image,ImageDraw
d,out,t0,t1=sys.argv[1],sys.argv[2],float(sys.argv[3]),float(sys.argv[4]);ev=float(sys.argv[5]) if len(sys.argv)>5 else 0;cols=int(sys.argv[6]) if len(sys.argv)>6 else 6;w=int(sys.argv[7]) if len(sys.argv)>7 else 330
fs=[];last=-99
for f in sorted(glob.glob(d+'/e-*.jpg')):
    t=float(re.search(r'-t([\d.]+)\.jpg',f).group(1))
    if t0<=t<=t1 and t-last>=ev: fs.append((t,f));last=t
im=Image.open(fs[0][1]);h=round(w*im.height/im.width);S=Image.new('RGB',(cols*w,((len(fs)+cols-1)//cols)*h))
D=ImageDraw.Draw(S)
for i,(t,f) in enumerate(fs):
    x,y=i%cols*w,i//cols*h;S.paste(Image.open(f).resize((w,h)),(x,y));D.rectangle([x,y,x+34,y+11],fill='black');D.text((x+2,y),f'{t:.1f}',fill='white')
S.save(out,quality=85);print(out,len(fs),S.size)
