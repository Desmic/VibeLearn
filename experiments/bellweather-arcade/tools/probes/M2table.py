# Task M2: before -> after census table from M2probe runs (draws, scene renders, quad renders (full-res), RT MB per view)
#   python3 tools/probes/M2table.py <before census.json> <after census.json>
import sys, json
b = json.load(open(sys.argv[1]))['views']; a = json.load(open(sys.argv[2]))['views']
print(f"{'view':15} {'draws':>11} {'scene':>7} {'quads (full)':>17} {'RT MB':>13}")
for v in b:
    if v not in a: continue
    x, y = b[v], a[v]
    print(f"{v:15} {x['draws']:>4} -> {y['draws']:<4} {x['sceneRenders']:>2} -> {y['sceneRenders']:<2} {x['quadRenders']:>3}({x['fullResQuads']}) -> {y['quadRenders']:>3}({y['fullResQuads']}) {x['rtMB']:>5} -> {y['rtMB']:<6}{'' if x['reached'] and y['reached'] else ' NOT REACHED'}")
