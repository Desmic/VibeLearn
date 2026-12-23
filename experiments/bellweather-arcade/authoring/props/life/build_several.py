"""(task AS3) several builds in one Blender, so one turn at the machine does more. blender ... --python build_several.py -- <folder> <thing> <thing> ..."""
import sys, os, traceback
H = os.path.dirname(os.path.abspath(__file__)); a = sys.argv[sys.argv.index('--') + 1:]; base = sys.argv[:sys.argv.index('--') + 1]
for t in a[1:]:
    sys.argv = base + [os.path.join(a[0], t + '.glb')]; f = os.path.join(H, f'build_{t}.py'); sys.modules.pop('life_lib', None)
    try: exec(compile(open(f, encoding='utf-8').read(), f, 'exec'), {'__name__': '__main__', '__file__': f})
    except Exception: print('Error in', t); traceback.print_exc(file=sys.stdout)
