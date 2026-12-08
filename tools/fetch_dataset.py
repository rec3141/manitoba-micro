#!/usr/bin/env python3
"""Copy one dataset's pipeline inputs into tools/data/<dataset>/ and prefix its MAG ids (docs/PIPELINE.md step 3).

Usage: fetch_dataset.py <dataset> [--skip-grex] [--skip-meta] [--skip-microscape]
Sources: Grex manitoba_micro/out_<dataset>/ and group_<dataset>.tsv (via concentration), the site metadata on
concentration, and the microscape kegg_heatmap.json on arbutus. All ssh is BatchMode (no new logins)."""
import os, sys, json, gzip, subprocess
from mmdata import DATASETS, ddir

name = sys.argv[1]; C = DATASETS[name]; out = ddir(name); pre = C['id_prefix']
os.makedirs(os.path.join(out, 'microscape'), exist_ok=True)
GREX = '~/scratch/project_nanopore'


def ssh(host_cmd, dest, gunzip=False):
    data = subprocess.run(host_cmd, check=True, capture_output=True, timeout=600).stdout
    if gunzip:
        data = gzip.decompress(data)
    open(dest, 'wb').write(data)
    print('  ', os.path.relpath(dest, out), len(data), 'bytes')


def grex(path, dest):
    ssh(['ssh', '-o', 'BatchMode=yes', 'concentration', f'ssh -o BatchMode=yes grex "cat {path}"'], dest)


if '--skip-grex' not in sys.argv:
    for f in ['mag_depths.tsv', 'mag_info.tsv', 'mag_traits.tsv', 'mag_bakta_traits.tsv', 'mag_dossier_extra.json.gz', 'kegg_decoder_dastool.tsv']:
        grex(f'{GREX}/manitoba_micro/out_{name}/{f}', os.path.join(out, f))
    grex(f"{GREX}/{C['group_tsv']}", os.path.join(out, 'groups.tsv'))
if '--skip-meta' not in sys.argv:
    ssh(['ssh', '-o', 'BatchMode=yes', 'concentration', f"cat /data/scratch/metadata/{C['latlon']}"], os.path.join(out, 'site_latlon.tsv'))
if '--skip-microscape' not in sys.argv:
    ssh(['ssh', '-o', 'BatchMode=yes', 'arbutus', f"cat /data/web/microscape.app/{C['microscape_slug']}/data/kegg_heatmap.json.gz"],
        os.path.join(out, 'microscape', 'kegg_heatmap.json'), gunzip=True)

# prefix MAG ids so datasets can be merged (idempotent), and fold KEGG-Decoder rows into the dossier extras
P = lambda m: m if not pre or m.startswith(pre) else pre + m
for f in ['mag_info.tsv', 'mag_traits.tsv', 'mag_bakta_traits.tsv']:
    p = os.path.join(out, f); L = open(p).read().split('\n')
    open(p, 'w').write('\n'.join([L[0]] + [P(x.split('\t', 1)[0]) + ('\t' + x.split('\t', 1)[1] if '\t' in x else '') if x else x for x in L[1:]]))
p = os.path.join(out, 'mag_depths.tsv'); L = open(p).read().split('\n')
open(p, 'w').write('\n'.join([L[0]] + [P(x.split('\t', 1)[0]) + '\t' + x.split('\t', 1)[1] if x else x for x in L[1:]]))
p = os.path.join(out, 'mag_dossier_extra.json.gz'); d = {P(m): v for m, v in json.load(gzip.open(p)).items()}
kd = os.path.join(out, 'kegg_decoder_dastool.tsv')
if os.path.exists(kd) and os.path.getsize(kd):
    lines = open(kd).read().rstrip('\n').split('\n'); hdr = lines[0].split('\t')
    alias = {m[len(pre):].replace('_', '-'): m for m in d}
    n = 0
    for L in lines[1:]:
        f = L.split('\t'); m = alias.get(f[0])
        if m:
            d[m]['kegg_decoder'] = {h: round(float(v), 2) for h, v in zip(hdr[1:], f[1:]) if v.strip() and float(v) > 0}; n += 1
    print('   KEGG-Decoder rows matched', n, 'of', len(d))
json.dump(d, gzip.open(p, 'wt'))
p = os.path.join(out, 'microscape', 'kegg_heatmap.json')
if os.path.exists(p):
    k = json.load(open(p)); k['mag_ids'] = [P(m) for m in k['mag_ids']]
    # module completeness for representatives that microscape lacks (run-reps-metabolism-grex.sh output)
    mc = os.path.join(out, 'reps_module_completeness.tsv')
    if '--skip-grex' not in sys.argv:
        try:
            grex(f'{GREX}/manitoba_micro/out_{name}/reps/module_completeness.tsv', mc)
        except subprocess.CalledProcessError:
            pass
    if os.path.exists(mc) and os.path.getsize(mc):
        L = [x.split('\t') for x in open(mc).read().rstrip('\n').split('\n')]
        cols = [c.split(':')[0] for c in L[0][1:]]; col = {c: i for i, c in enumerate(cols)}
        rows = {P(r[0]): [float(v) if v else 0.0 for v in r[1:]] for r in L[1:]}
        scale = 100.0 if max((max(v) for v in rows.values() if v), default=0) > 1.5 else 1.0
        have = {m: i for i, m in enumerate(k['mag_ids'])}
        for m, v in rows.items():
            vec = [round(v[col[c]] / scale, 3) if c in col else 0.0 for c in k['module_ids']]
            if m in have:
                k['matrix'][have[m]] = vec
            else:
                k['mag_ids'].append(m); k['matrix'].append(vec)
        print('   module completeness from reps table:', len(rows), 'MAGs')
    json.dump(k, open(p, 'w'))
print('fetched', name, 'into', out)
