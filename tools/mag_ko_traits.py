#!/usr/bin/env python3
"""Count phenotype marker genes per representative MAG from the danaSeq per-MAG annotation tables.

Usage: mag_ko_traits.py <mag_analysis_dir> <out.tsv> [reps_dir]
(reps_dir: output of run-reps-metabolism-grex.sh; its per_mag/ tables are used when present)
For every representative MAG (binning/derep/representatives) reads
metabolism/per_mag/per_mag/<mag>.tsv (KO and PFAMs per protein) and reports, per marker set,
how many of its genes are present ("n/total"). Pure stdlib (Grex python3.6).
"""
import os, sys, glob, csv
src, out = sys.argv[1], sys.argv[2]
PER_MAG = [os.path.join(sys.argv[3], 'per_mag')] if len(sys.argv) > 3 else []
PER_MAG.append(os.path.join(src, 'metabolism/per_mag/per_mag'))
KO = {
    # flagellum: basal body, motor switch, export, hook, filament; motor stator
    'flagellum': ['K02409', 'K02410', 'K02416', 'K02417', 'K02400', 'K02401', 'K02387', 'K02388', 'K02390', 'K02406'],
    'motor': ['K02556', 'K02557'],
    'chemotaxis': ['K03407', 'K03408', 'K03413', 'K03406', 'K03412', 'K00575'],
    'pili': ['K02650', 'K02652', 'K02653', 'K02669', 'K02666'],
    'sporulation': ['K07699', 'K06378', 'K06382', 'K06390', 'K04769'],
    'nitrogen_fixation': ['K02588', 'K02586', 'K02591'],
    'anoxygenic_photo': ['K08928', 'K08929'],
    'rhodopsin': ['K04641'],
    'photosystem2': ['K02703', 'K02706'],
    'sulfate_reduction': ['K11180', 'K11181', 'K00394'],
    'denitrification': ['K00368', 'K15864', 'K04561', 'K00376'],
    'ammonia_oxidation': ['K10944', 'K10945', 'K10946'],
    'crispr': ['K15342', 'K09951'],
}
PFAM = {'gas_vesicle': ['Gas_vesicle', 'GvpG', 'GvpK', 'GvpL_GvpF'], 'rhodopsin_pfam': ['Bac_rhodopsin'],
        'magnetosome_pfam': ['MamB']}  # MamB-like CDF hits are weak evidence; reported, not used alone
reps = sorted(os.path.basename(f)[:-3] for f in glob.glob(os.path.join(src, 'binning/derep/representatives/*.fa')))
cols = list(KO) + list(PFAM)
with open(out, 'w') as o:
    o.write('mag\tn_proteins\t' + '\t'.join(cols) + '\n')
    for m in reps:
        f = next((os.path.join(d, m + '.tsv') for d in PER_MAG if os.path.exists(os.path.join(d, m + '.tsv'))), '')
        kos, pf, n = set(), set(), 0
        if os.path.exists(f):
            for r in csv.DictReader(open(f), delimiter='\t'):
                n += 1
                if r.get('KO'):
                    kos.update(k.replace('ko:', '') for k in r['KO'].split(','))
                if r.get('PFAMs'):
                    pf.update(r['PFAMs'].split(','))
        vals = [f"{sum(k in kos for k in KO[c])}/{len(KO[c])}" for c in KO] + \
               [f"{sum(p in pf for p in PFAM[c])}/{len(PFAM[c])}" for c in PFAM]
        o.write(m + '\t' + str(n) + '\t' + '\t'.join(vals) + '\n')
print('wrote', len(reps), file=sys.stderr)
