# per-bin share of bp on contigs Tiara calls eukarya (or organelle), for spotting eukaryotes binned as bacteria
import sys, os, csv, glob
ds, bindirs = sys.argv[1], sys.argv[2:]
cls = {r['sequence_id']: r['class_fst_stage'] for r in csv.DictReader(open(f'{ds}/eukaryotic/tiara/tiara_output.tsv'), delimiter='\t')}
w = csv.writer(sys.stdout, delimiter='\t'); w.writerow(['bin', 'bp', 'euk_bp', 'euk_frac', 'organelle_bp'])
for d in bindirs:
    for f in sorted(glob.glob(f'{d}/*.fa')):
        L = {}; cur = None
        for line in open(f):
            if line[0] == '>': cur = line[1:].split()[0]; L[cur] = 0
            else: L[cur] += len(line.strip())
        bp = sum(L.values()); e = sum(v for c, v in L.items() if cls.get(c) == 'eukarya'); o = sum(v for c, v in L.items() if cls.get(c) == 'organelle')
        w.writerow([os.path.basename(f)[:-3], bp, e, round(e / bp, 4) if bp else 0, o])
