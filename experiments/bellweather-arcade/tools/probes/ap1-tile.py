# (task AP1) Tile captured JPEGs, preserving filenames for evidence attribution.
import json,sys,os # (task AP1)
from PIL import Image,ImageDraw # (task AP1)
p=sys.argv[1]; files=json.load(open(p+'/frames.json')) # (task AP1)
for start in range(0,len(files),12): # (task AP1)
    sheet=Image.new('RGB',(1280,800),'#202020'); draw=ImageDraw.Draw(sheet) # (task AP1)
    for j,f in enumerate(files[start:start+12]): # (task AP1)
        im=Image.open(f); im.thumbnail((426,225)); x=(j%3)*426; y=(j//3)*200; im.thumbnail((426,177)); sheet.paste(im,(x,y));draw.text((x+4,y+178),os.path.basename(f),fill='white') # (task AP1)
    sheet.save(p+'/sheet-%02d.jpg'%(start//12),quality=88) # (task AP1)
