"""(task AS1) several things in one Blender: build and look, without starting the program again for each.
blender -b -t 4 --factory-startup --python batch.py -- <scratch folder> "house:2.7:figure star:2.45:figure" [nobuild]"""
import bpy, sys, os, runpy, traceback
here = os.path.dirname(os.path.abspath(__file__)); a = sys.argv[sys.argv.index('--') + 1:]; S = a[0]; build = 'nobuild' not in a[2:]
def go(script, *args):
    bpy.ops.wm.read_factory_settings(use_empty=True); sys.modules.pop('made_kit', None)   # each starts with the kit's dice as they were
    sys.argv = ['blender', '--', *args]
    try: runpy.run_path(f'{here}/{script}', run_name='__main__')
    except Exception: traceback.print_exc(); print('Error in', script, args[0], flush=True)
for q in a[1].split():
    n, h, mode = q.split(':')
    if build: go(f'build_{n}.py', f'{S}/{n}.glb')
    for m in mode.split('+'):
        if m != 'none': go('sheet.py', f'{S}/{n}.glb', f'{S}/{n}', h, m, f'{S}/moves.json', n)
    print('DONE', n, flush=True)
