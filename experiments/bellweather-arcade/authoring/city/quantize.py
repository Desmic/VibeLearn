"""Shrink the city's GLBs (task C1c, to keep public/city/ under its 12 MB with the new rock): normals as normalized bytes
(KHR_mesh_quantization, three's GLTFLoader reads it with no decoder), vertex colours as normalized unsigned bytes (core
glTF), and no UVs on primitives whose material never reads them (leaves, lit windows, hard light, lumen, glass). Positions,
indices and the other UVs are kept as they are. src/city/city.ts turns every attribute back into plain floats on load.
    python3 authoring/city/quantize.py public/city/*.glb      (rewrites each file in place; idempotent)"""
import json, struct, sys
import numpy as np

NO_UV = {'city_leaf', 'city_window', 'city_light', 'city_lumen', 'city_glass'}
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


def read(path):
    b = open(path, 'rb').read()
    magic, ver, length = struct.unpack_from('<III', b, 0); assert magic == 0x46546C67
    jl, jt = struct.unpack_from('<II', b, 12); js = json.loads(b[20:20 + jl])
    off = 20 + jl; bl, bt = struct.unpack_from('<II', b, off); bin_ = b[off + 8: off + 8 + bl]
    return js, bin_


def acc_data(js, bin_, i):
    a = js['accessors'][i]; bv = js['bufferViews'][a['bufferView']]; dt = CT[a['componentType']]; n = NC[a['type']]
    start = bv.get('byteOffset', 0) + a.get('byteOffset', 0); stride = bv.get('byteStride', 0); es = np.dtype(dt).itemsize * n
    if stride and stride != es:
        raw = np.frombuffer(bin_, np.uint8, a['count'] * stride, start).reshape(a['count'], stride)[:, :es].copy()
        arr = raw.view(dt).reshape(a['count'], n)
    else:
        arr = np.frombuffer(bin_, dt, a['count'] * n, start).reshape(a['count'], n).copy()
    if a.get('normalized'):
        if dt == np.int8: arr = np.maximum(arr / 127., -1)
        elif dt == np.uint8: arr = arr / 255.
        elif dt == np.int16: arr = np.maximum(arr / 32767., -1)
        elif dt == np.uint16: arr = arr / 65535.
    return arr


def quantize(path):
    js, bin_ = read(path)
    mats = [m.get('name', '') for m in js.get('materials', [])]
    new_acc, out, views = [], bytearray(), []
    def put(arr, ctype, typ, normalized=False, minmax=False, target=None, stride=None):
        while len(out) % 4: out.append(0)
        view = {'buffer': 0, 'byteOffset': len(out)}
        if stride:   # pad each element to the stride (vertex attributes are 4-byte aligned)
            n = arr.shape[0]; es = arr.dtype.itemsize * arr.shape[1]
            buf = np.zeros((n, stride), np.uint8); buf[:, :es] = arr.view(np.uint8).reshape(n, es); data = buf.tobytes(); view['byteStride'] = stride
        else: data = arr.tobytes()
        view['byteLength'] = len(data)
        if target: view['target'] = target
        out.extend(data); views.append(view)
        a = {'bufferView': len(views) - 1, 'componentType': ctype, 'count': int(arr.shape[0]), 'type': typ}
        if normalized: a['normalized'] = True
        if minmax: a['min'] = [float(x) for x in arr.min(0)]; a['max'] = [float(x) for x in arr.max(0)]
        new_acc.append(a); return len(new_acc) - 1
    old = js['accessors']; done = {}
    def copy(i, target):
        if i in done: return done[i]
        a = old[i]; arr = acc_data(js, bin_, i) if not a.get('normalized') else None
        if arr is None:   # copy a normalized accessor as stored
            bv = js['bufferViews'][a['bufferView']]; dt = CT[a['componentType']]; n = NC[a['type']]; start = bv.get('byteOffset', 0) + a.get('byteOffset', 0)
            stride = bv.get('byteStride', 0); es = np.dtype(dt).itemsize * n
            if stride and stride != es: raw = np.frombuffer(bin_, np.uint8, a['count'] * stride, start).reshape(a['count'], stride)[:, :es].copy().view(dt).reshape(a['count'], n)
            else: raw = np.frombuffer(bin_, dt, a['count'] * n, start).reshape(a['count'], n).copy()
            k = put(raw, a['componentType'], a['type'], True, False, target, stride if stride and stride != es else None)
        else:
            arr = arr.astype(CT[a['componentType']]); k = put(arr, a['componentType'], a['type'], False, 'min' in a, target)
        done[i] = k; return k
    for mesh in js.get('meshes', []):
        for p in mesh['primitives']:
            mat = mats[p['material']] if 'material' in p else ''
            at = p['attributes']; na = {}
            for name, i in at.items():
                if name == 'TEXCOORD_0' and mat in NO_UV: continue
                if name == 'NORMAL' and not old[i].get('normalized'):
                    v = acc_data(js, bin_, i); q = np.clip(np.round(v * 127), -127, 127).astype(np.int8)
                    na[name] = put(q, 5120, 'VEC3', True, False, 34962, 4)
                elif name.startswith('COLOR_') and old[i]['componentType'] != 5121:
                    v = acc_data(js, bin_, i)
                    if v.shape[1] == 3: v = np.concatenate([v, np.ones((v.shape[0], 1))], 1)
                    q = np.clip(np.round(v * 255), 0, 255).astype(np.uint8)
                    na[name] = put(q, 5121, 'VEC4', True, False, 34962)
                else: na[name] = copy(i, 34962)
            p['attributes'] = na
            if 'indices' in p: p['indices'] = copy(p['indices'], 34963)
    js['accessors'] = new_acc; js['bufferViews'] = views
    while len(out) % 4: out.append(0)
    js['buffers'] = [{'byteLength': len(out)}]
    for k in ('extensionsUsed', 'extensionsRequired'):
        s = set(js.get(k, [])); s.add('KHR_mesh_quantization'); js[k] = sorted(s)
    j = json.dumps(js, separators=(',', ':')).encode()
    while len(j) % 4: j += b' '
    total = 12 + 8 + len(j) + 8 + len(out)
    before = len(open(path, 'rb').read())
    with open(path, 'wb') as f:
        f.write(struct.pack('<III', 0x46546C67, 2, total)); f.write(struct.pack('<II', len(j), 0x4E4F534A)); f.write(j)
        f.write(struct.pack('<II', len(out), 0x004E4942)); f.write(out)
    print(f'[city] quantized {path}: {before / 1024:.0f} -> {total / 1024:.0f} KB')


if __name__ == '__main__':
    for p in sys.argv[1:]: quantize(p)
