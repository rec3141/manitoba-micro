#!/usr/bin/env python3
"""Count phenotype genes per representative MAG from Bakta product names and Pfam xrefs.

Usage: mag_bakta_traits.py <mag_analysis_dir> <out.tsv>
Streams annotation/bakta/basic/annotation.tsv once; contigs map to MAGs via the
representative FASTA headers. Pure stdlib (Grex python3.6).
"""
import os, sys, glob, re
src, out = sys.argv[1], sys.argv[2]
TRAITS = [  # (column, product regex, Pfam ids)
    ('flagellin', r'flagellin', ['PF00669', 'PF00700']),
    ('flagellar', r'flagellar|flagellum', []),
    ('motor', r'motility protein [AB]|flagellar motor protein', ['PF00691']),
    ('chemotaxis', r'chemotaxis|methyl-accepting', ['PF00015']),
    ('pili', r'pilin|type IV pilus|pilus assembly|twitching', ['PF07963']),
    ('gliding', r'gliding motility|T9SS', []),
    ('sporulation', r'sporulation|spore (coat|germination)|stage [IV]+ sporulation', []),
    ('nitrogenase', r'nitrogenase', ['PF00142']),
    ('photosystem', r'photosystem', []),
    ('reaction_center', r'photosynthetic reaction cent', ['PF00124']),
    ('rhodopsin', r'rhodopsin', ['PF01036']),
    ('gas_vesicle', r'gas vesicle', ['PF00741', 'PF05121']),
    ('magnetosome', r'magnetosome', []),
    ('crispr', r'CRISPR-associated', []),
    ('s_layer', r'S-layer', []),
]
c2m = {}
for f in glob.glob(os.path.join(src, 'binning/derep/representatives/*.fa')):
    m = os.path.basename(f)[:-3]
    for line in open(f):
        if line[0] == '>':
            c2m[line[1:].split()[0]] = m
mags = sorted(set(c2m.values()))
cnt = {m: [0] * len(TRAITS) for m in mags}
ncds = {m: 0 for m in mags}
rx = [(re.compile(p, re.I), set(pf)) for _, p, pf in TRAITS]
with open(os.path.join(src, 'annotation/bakta/basic/annotation.tsv')) as fh:
    for line in fh:
        if line[0] == '#':
            continue
        contig = line.split('\t', 1)[0]
        m = c2m.get(contig)
        if m is None:
            continue
        f = line.rstrip('\n').split('\t')
        if len(f) < 8 or f[1] != 'cds':
            continue
        ncds[m] += 1
        prod, xref = f[7], f[8] if len(f) > 8 else ''
        pfs = set(x.strip()[5:].split('.')[0] for x in xref.split(',') if x.strip().startswith('PFAM:'))
        for j, (r, pf) in enumerate(rx):
            if r.search(prod) or (pf and pfs & pf):
                cnt[m][j] += 1
with open(out, 'w') as o:
    o.write('mag\tn_cds\t' + '\t'.join(t[0] for t in TRAITS) + '\n')
    for m in mags:
        o.write(m + '\t' + str(ncds[m]) + '\t' + '\t'.join(map(str, cnt[m])) + '\n')
print('wrote', len(mags), file=sys.stderr)
