"""(task OR1) the pictures of or1-see.mjs on one sheet: python or1-see-sheet.py <folder> <out.jpg>"""
import sys
from PIL import Image, ImageDraw
d, out = sys.argv[1:3]; S = [('behind', 'he arrives'), ('two', 'the two of them'), ('opens', 'the last picture opens'), ('opensUp', 'the same, the lens and its look higher'), ('last', 'the last picture drawn back')]
W = Image.new('RGB', (844 + 960 + 30, len(S) * 570 + 10), (20, 18, 28)); D = ImageDraw.Draw(W)
for i, (s, t) in enumerate(S):
    D.text((10, i * 570 + 8), t + ' (shapes and places from the game builder; light, sky and water are stand-ins)', fill=(230, 225, 240))
    for x, z in ((10, 'phone'), (864, 'pc')): W.paste(Image.open(f'{d}/{s}-{z}.ppm'), (x, i * 570 + 26))
W.save(out, quality=88)
