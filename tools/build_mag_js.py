#!/usr/bin/env python3
"""Turn tools/chat/<mag>.json (agent-written dossiers) into js/mags/<mag>.js, loaded by the game on demand.
Adds the MAG's Bakta gene symbols (from tools/data/<dataset>/mag_dossier_extra.json.gz) for "do you have gene X?" questions."""
import os, json, gzip, glob, subprocess, sys
H = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(H, '..', 'js', 'mags')
os.makedirs(OUT, exist_ok=True)
sys.path.insert(0, H)
from mmdata import merged_extra  # noqa: E402
extra = merged_extra()
renames = json.load(open(os.path.join(H, 'nick_renames.json'))) if os.path.exists(os.path.join(H, 'nick_renames.json')) else {}
import re
def rename(x, old, new):
    if isinstance(x, str): return re.sub(r'\b' + re.escape(old) + r'\b', new, x)
    if isinstance(x, list): return [rename(v, old, new) for v in x]
    if isinstance(x, dict): return {k: rename(v, old, new) for k, v in x.items()}
    return x
ok = bad = 0
for f in sorted(glob.glob(os.path.join(H, 'chat', '*.json'))):
    if subprocess.run([sys.executable, os.path.join(H, 'check_chat.py'), f], stdout=subprocess.DEVNULL).returncode:
        print('skip (fails check):', os.path.basename(f)); bad += 1; continue
    d = json.load(open(f)); m = d['mag']
    if m in renames:  # nickname changed after the agents wrote the text (to keep names unique)
        d = rename(d, renames[m]['old'], renames[m]['new'])
    d['gene_symbols'] = extra.get(m, {}).get('gene_symbols', [])
    with open(os.path.join(OUT, m + '.js'), 'w') as o:
        o.write('(window.MM_MAGINFO = window.MM_MAGINFO || {})[' + json.dumps(m) + '] = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n')
    ok += 1
print(f'wrote {ok} js/mags files, skipped {bad}')
