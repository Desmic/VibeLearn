"""(task LD1) commit 380f1c6 has main.ts's first render() before the warm-up loop; the working tree and FZ1's own tested build have it after 'vl:linked'. Puts it there."""
import sys
p = sys.argv[1]; L = open(p, encoding='utf8', newline='').read().split('\n')
r = [i for i, l in enumerate(L) if l.startswith("render();get('loading').hidden=true;")]; k = [i for i, l in enumerate(L) if l.startswith("performance.mark('vl:linked')")]
assert len(r) == 1 and len(k) == 1
if r[0] < k[0]: l = L.pop(r[0]); L.insert(k[0], l); open(p, 'w', encoding='utf8', newline='').write('\n'.join(L)); print('moved')
