#!/usr/bin/env python3
"""Cluster water samples by MAG composition and report the groups.

Usage: cluster_samples.py --dataset <name> [k]
Reads tools/data/<name>/{mag_depths.tsv, mag_info.tsv, groups.tsv};
writes tools/data/<name>/clusters.tsv (sample -> cluster) and prints a summary per k.

Relative abundance of a MAG in a sample = its length-weighted mean depth divided by the
sum over all MAGs in that sample (depth ~ genome copies ~ cells, one genome per cell).
Clustering = Ward linkage on Hellinger-transformed (square-root) relative abundance;
silhouette is reported in Bray-Curtis distance. Average linkage chained almost every sample
into one cluster, so Ward is used to get a few balanced groups.
"""
import sys, os, csv
import numpy as np
from scipy.cluster.hierarchy import linkage, fcluster  # noqa
from scipy.spatial.distance import pdist, squareform
from sklearn.metrics import silhouette_score

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from mmdata import DATASETS, ddir  # noqa: E402
MIN_DEPTH = 5.0       # samples whose MAGs sum to less total depth are too thin to profile
MIN_CLUSTER = 5       # smaller clusters are reported but not made into slides


def load(name):
    D = ddir(name)
    rows = list(csv.reader(open(os.path.join(D, 'mag_depths.tsv')), delimiter='\t'))
    samples = rows[0][2:]
    mags = [r[0] for r in rows[1:]]
    X = np.array([[float(v) for v in r[2:]] for r in rows[1:]]).T  # samples x mags
    info = {r['mag']: r for r in csv.DictReader(open(os.path.join(D, 'mag_info.tsv')), delimiter='\t')}
    meta = {}
    for r in csv.reader(open(os.path.join(D, 'groups.tsv')), delimiter='\t'):
        fc = r[0].split('_')[3]
        meta[fc + '_' + r[1]] = {'project': r[2], 'habitat': r[3], 'mb': r[4]}
    return samples, mags, X, info, meta


def taxon(info, m, rank):
    c = info.get(m, {}).get('classification', 'NA')
    for part in c.split(';'):
        if part.startswith(rank + '__'):
            return part[3:] or 'unclassified'
    return 'unclassified'


def keep_samples(name, samples, X, meta):
    ex = set(DATASETS[name].get('exclude_habitats', []))
    return [i for i, s in enumerate(samples) if meta.get(s, {}).get('habitat', '?') not in ex and X[i].sum() >= MIN_DEPTH]


def main():
    args = sys.argv[1:]
    name = args[args.index('--dataset') + 1] if '--dataset' in args else 'freshwater'
    args = [a for i, a in enumerate(args) if a != '--dataset' and (i == 0 or args[i - 1] != '--dataset')]
    D = ddir(name)
    samples, mags, X, info, meta = load(name)
    keep = keep_samples(name, samples, X, meta)
    print(f'{len(samples)} samples; {len(keep)} kept (habitat not excluded, total MAG depth >= {MIN_DEPTH})')
    S = [samples[i] for i in keep]
    R = X[keep] / X[keep].sum(1, keepdims=True)
    dist = pdist(R, 'braycurtis')
    Z = linkage(np.sqrt(R), 'ward')
    ks = [int(args[0])] if args else range(2, 11)
    for k in ks:
        lab = fcluster(Z, k, 'maxclust')
        sizes = np.bincount(lab)[1:]
        sil = silhouette_score(squareform(dist), lab, metric='precomputed')
        big = (sizes >= MIN_CLUSTER).sum()
        print(f'k={k:2d} silhouette={sil:.3f} sizes={sorted(sizes.tolist(), reverse=True)} clusters>={MIN_CLUSTER}: {big}')
    if len(ks) != 1:
        return
    k = ks[0]
    lab = fcluster(Z, k, 'maxclust')
    phyla = np.array([taxon(info, m, 'p') for m in mags])
    genera = np.array([taxon(info, m, 'g') for m in mags])
    with open(os.path.join(D, 'clusters.tsv'), 'w') as o:
        o.write('sample\tcluster\tproject\thabitat\ttotal_mag_depth\n')
        for s, c, i in zip(S, lab, keep):
            m = meta.get(s, {})
            o.write(f"{s}\t{c}\t{m.get('project', '?')}\t{m.get('habitat', '?')}\t{X[i].sum():.1f}\n")
    for c in sorted(set(lab), key=lambda c: -(lab == c).sum()):
        idx = np.where(lab == c)[0]
        prof = R[idx].mean(0)
        order = np.argsort(-prof)
        n95 = int(np.searchsorted(np.cumsum(prof[order]), 0.95) + 1)
        hab = {}
        proj = {}
        for i in idx:
            m = meta.get(S[i], {})
            hab[m.get('habitat', '?')] = hab.get(m.get('habitat', '?'), 0) + 1
            proj[m.get('project', '?')] = proj.get(m.get('project', '?'), 0) + 1
        ph = {}
        for j in order[:n95]:
            ph[phyla[j]] = ph.get(phyla[j], 0) + prof[j]
        print(f'\n== cluster {c}: {len(idx)} samples  habitat {hab}  project {proj}')
        print(f'   MAGs to 95%: {n95}   phyla: ' + ', '.join(f'{p} {v:.0%}' for p, v in sorted(ph.items(), key=lambda x: -x[1])[:6]))
        print('   top: ' + ', '.join(f'{genera[j]} ({phyla[j]}) {prof[j]:.1%}' for j in order[:8]))


if __name__ == '__main__':
    main()
