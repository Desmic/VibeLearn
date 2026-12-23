# Task UI1: stills onto one sheet, each with its words under it.  python ui1-sheet.py out.jpg <columns> <cell width> "still|words"...
import sys
from PIL import Image, ImageDraw, ImageFont
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); a=[(x+'|').split('|')[:2] for x in sys.argv[4:]]; ims=[Image.open(f).convert('RGB') for f,_ in a]
ims=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in ims]; H=max(i.height for i in ims); r=-(-len(ims)//c); cap=26 if any(t for _,t in a) else 0
s=Image.new('RGB',(c*w+(c-1)*6,r*(H+cap)+(r-1)*6),'#333'); d=ImageDraw.Draw(s); font=ImageFont.truetype('arial.ttf',16)
for k,i in enumerate(ims): x,y=(k%c)*(w+6),(k//c)*(H+cap+6); s.paste(i,(x,y)); d.text((x+6,y+H+3),a[k][1],fill='white',font=font)
s.save(o,quality=86)
