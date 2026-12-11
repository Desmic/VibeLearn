# Zip's sculpted parts file under the 2 MB load budget (task P1-Z4): re-encode its normal map as a JPEG at full size
#   python3 tools/zip-sculpt-pack.py [quality=92]        (Pillow; rewrites public/characters/zip-sculpt-parts.glb)
# The baked 2048 px PNG alone is 2.54 MB. A 4:4:4 JPEG at quality 92 keeps every pixel of the atlas (its islands are
# small) at about 0.7 MB; geometry, UVs and materials are left as they are. Idempotent: a JPEG already in place is kept.
import json, struct, io, sys
from PIL import Image
GLB = 'public/characters/zip-sculpt-parts.glb'; Q = int(sys.argv[1]) if len(sys.argv) > 1 else 92
b = open(GLB, 'rb').read(); jl = struct.unpack_from('<I', b, 12)[0]; j = json.loads(b[20:20 + jl]); bl = struct.unpack_from('<I', b, 20 + jl)[0]; bin_ = b[28 + jl:28 + jl + bl]
views = j['bufferViews']; data = [bin_[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']] for v in views]
for im in j['images']:
    if im.get('mimeType') != 'image/png': continue
    src = Image.open(io.BytesIO(data[im['bufferView']])).convert('RGB'); o = io.BytesIO(); src.save(o, 'JPEG', quality=Q, subsampling=0, optimize=True)
    data[im['bufferView']] = o.getvalue(); im['mimeType'] = 'image/jpeg'; print('normal map', src.size, '->', len(o.getvalue()), 'bytes')
out = b''
for v, d in zip(views, data):
    v['byteOffset'] = len(out); v['byteLength'] = len(d); out += d + b'\0' * (-len(d) % 4)
j['buffers'][0]['byteLength'] = len(out)
js = json.dumps(j, separators=(',', ':')).encode(); js += b' ' * (-len(js) % 4)
glb = struct.pack('<III', 0x46546C67, 2, 12 + 8 + len(js) + 8 + len(out)) + struct.pack('<II', len(js), 0x4E4F534A) + js + struct.pack('<II', len(out), 0x004E4942) + out
open(GLB, 'wb').write(glb); print(GLB, len(b), '->', len(glb), 'bytes')
