"""bake_stall.py: the Baker's stall's textures end to end (mesh, renders, paintings, bake) in one command.

  PY=/tmp/claude-0/P1T/venv/bin/python   (Python with bpy 5.2.2, numpy, pillow)
  $PY tools/assets/bake_stall.py --paint-set gpt --paint-dir DIR --work W [--out authoring/props/stall]
      the image-model paint-overs in DIR (<view>.png, 1024 RGBA, masked; DIR/sources.json says who painted them),
      five views (authoring/props/stall/views.json), the part-6 method (paintproject.py defaults)
  $PY tools/assets/bake_stall.py --paint-set standin --work W --legacy
      the stand-in of 10 Dec: seven views (views-p1t.json), paintover_standin.py, the P1-T method (--legacy-p1t);
      gives back the first outputs byte for byte when run on the same mesh and renders
The mesh is built into W by build_stall.py unless --mesh is given; views are rendered into W/views unless the
frames are already there (renders the paintings were made over must not change under them, so they are kept).
Extra arguments after `--` go to paintproject.py bake (e.g. -- --colour-match local).
"""
import argparse, json, os, subprocess, sys

HERE = os.path.dirname(os.path.abspath(__file__)); GAME = os.path.dirname(os.path.dirname(HERE))


def run(cmd, log):
    print('[bake_stall]', ' '.join(cmd[:4]), '...', '->', log)
    with open(log, 'w') as f:
        r = subprocess.run(cmd, stdout=f, stderr=subprocess.STDOUT, cwd=GAME)
    if r.returncode: sys.exit(f'[bake_stall] failed ({r.returncode}); see {log}')


def main():
    argv = sys.argv[1:]; extra = []
    if '--' in argv: i = argv.index('--'); argv, extra = argv[:i], argv[i + 1:]
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--paint-set', choices=['gpt', 'standin'], required=True)
    ap.add_argument('--paint-dir', help='the paintings (gpt)')
    ap.add_argument('--work', required=True)
    ap.add_argument('--mesh', help='a .blend from build_stall.py (default: build one into --work)')
    ap.add_argument('--out', default=os.path.join(GAME, 'authoring/props/stall'))
    ap.add_argument('--views', help='views JSON (default: views.json, or views-p1t.json with --legacy)')
    ap.add_argument('--legacy', action='store_true', help='the P1-T method (paintproject.py --legacy-p1t)')
    ap.add_argument('--samples', type=int, default=32)
    a = ap.parse_args(argv)
    py = sys.executable; W = os.path.abspath(a.work); os.makedirs(os.path.join(W, 'views'), exist_ok=True)
    views = a.views or os.path.join(GAME, 'authoring/props/stall', 'views-p1t.json' if a.legacy else 'views.json')
    names = [v['name'] for v in json.load(open(views))['views']]
    mesh = a.mesh or os.path.join(W, 'stall.blend')
    if not a.mesh: run([py, 'tools/assets/build_stall.py', '--', '--blend', mesh], os.path.join(W, 'build.log'))
    common = ['--mesh', mesh, '--object', 'BakersStall', '--rig', 'tools/assets/rigs/court-morning.json', '--views', views, '--work', W]
    missing = [n for n in names if not os.path.exists(os.path.join(W, 'views', n + '.png'))]
    if missing:
        vs = json.load(open(views)); vs['views'] = [v for v in vs['views'] if v['name'] in missing]
        sub = os.path.join(W, 'views-to-render.json'); json.dump(vs, open(sub, 'w'))
        run([py, 'tools/assets/paintproject.py', '--', 'render', *common[:6], '--views', sub, '--work', W, '--samples', str(a.samples)],
            os.path.join(W, 'render.log'))
    if a.paint_set == 'standin':
        pdir = os.path.join(W, 'paint')
        run([py, 'tools/assets/paintover_standin.py', '--views', os.path.join(W, 'views'), '--out', pdir], os.path.join(W, 'paint.log'))
    else:
        if not a.paint_dir: sys.exit('--paint-dir is required with --paint-set gpt')
        pdir = os.path.abspath(a.paint_dir)
    paints = []
    for n in names: paints += ['--paint', f'{n}={os.path.join(pdir, n + ".png")}']
    src = os.path.join(pdir, 'sources.json')
    run([py, 'tools/assets/paintproject.py', '--', 'bake', *common, *paints, *(['--paint-source', src] if os.path.exists(src) else []),
         '--out', a.out, '--name', 'stall', '--light-samples', '256', '--shell', '0.02', '--shell-parts', 'awning,legs,counter_top',
         *(['--legacy-p1t'] if a.legacy else []), *extra], os.path.join(W, 'bake.log'))
    print('[bake_stall] done ->', a.out)


if __name__ == '__main__':
    main()
