# Task UI1: stills onto one sheet.  python ui1-sheet.py out.jpg <columns> <cell width> still...
import sys
from PIL import Image
o,c,w=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); ims=[Image.open(f).convert('RGB') for f in sys.argv[4:]]
ims=[i.resize((w,round(i.height*w/i.width)),Image.LANCZOS) for i in ims]; H=max(i.height for i in ims); r=-(-len(ims)//c)
s=Image.new('RGB',(c*w+(c-1)*6,r*H+(r-1)*6))
for k,i in enumerate(ims): s.paste(i,((k%c)*(w+6),(k//c)*(H+6)))
s.save(o,quality=86)
