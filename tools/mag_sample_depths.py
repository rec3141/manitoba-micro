#!/usr/bin/env python3
"""Per-MAG, per-sample mean depth for the dereplicated MAGs of a danaSeq mag_analysis run.

Usage: mag_sample_depths.py <mag_analysis_dir> <out_dir>

Writes:
  mag_depths.tsv  MAG x sample length-weighted mean depth (from mapping/depths.txt)
  mag_info.tsv    MAG, GTDB classification, completeness, contamination, genome size, GC
Pure stdlib (runs on Grex's system python3.6).
"""
import os, sys, glob, csv
src, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)

# contig -> representative MAG
c2m = {}
reps = sorted(glob.glob(os.path.join(src, 'binning/derep/representatives/*.fa')))
mags = [os.path.basename(f)[:-3] for f in reps]
for f, m in zip(reps, mags):
    with open(f) as fh:
        for line in fh:
            if line.startswith('>'):
                c2m[line[1:].split()[0]] = m
print('representatives', len(mags), 'contigs', len(c2m), file=sys.stderr)

# stream the depth table
with open(os.path.join(src, 'mapping/depths.txt')) as fh:
    head = fh.readline().rstrip('\n').split('\t')
    scol = [i for i, h in enumerate(head) if h.endswith('.sorted.bam')]
    samples = [head[i][:-len('.sorted.bam')] for i in scol]
    acc = {m: [0.0] * len(scol) for m in mags}
    blen = {m: 0 for m in mags}
    for line in fh:
        name, rest = line.split('\t', 1)
        m = c2m.get(name)
        if m is None:
            continue
        f = line.rstrip('\n').split('\t')
        L = int(f[1]); blen[m] += L
        a = acc[m]
        for j, i in enumerate(scol):
            a[j] += float(f[i]) * L
with open(os.path.join(out, 'mag_depths.tsv'), 'w') as o:
    o.write('mag\tlength\t' + '\t'.join(samples) + '\n')
    for m in mags:
        L = blen[m] or 1
        o.write(m + '\t' + str(blen[m]) + '\t' + '\t'.join('%.4g' % (x / L) for x in acc[m]) + '\n')

# info: taxonomy, quality
tax = {}
for row in csv.DictReader(open(os.path.join(src, 'taxonomy/gtdbtk/gtdbtk_taxonomy.tsv')), delimiter='\t'):
    tax[row['user_genome']] = row['classification']
q = {}
for row in csv.DictReader(open(os.path.join(src, 'binning/checkm2/quality_report.tsv')), delimiter='\t'):
    q[row['Name']] = row
dq = {}
for row in csv.DictReader(open(os.path.join(src, 'binning/derep/derep_clusters.tsv')), delimiter='\t'):
    if row['genome'] == row['representative']:
        dq[row['genome']] = row
def look(d, m):
    for k in (m, m.replace('dastool-', ''), m.replace('dastool-', 'dastool_'), m.replace('-', '_')):
        if k in d:
            return d[k]
    return None
with open(os.path.join(out, 'mag_info.tsv'), 'w') as o:
    o.write('mag\tclassification\tcompleteness\tcontamination\tgenome_size\tgc\n')
    for m in mags:
        r, d = look(q, m) or {}, dq.get(m) or {}
        o.write('\t'.join([m, look(tax, m) or 'NA', d.get('completeness', r.get('Completeness', 'NA')),
                           d.get('contamination', r.get('Contamination', 'NA')), r.get('Genome_Size', 'NA'),
                           r.get('GC_Content', 'NA')]) + '\n')
print('done', file=sys.stderr)
