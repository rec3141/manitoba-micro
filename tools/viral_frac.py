# per-bin viral fraction: bp on contigs geNomad calls virus (whole contig) or provirus (the region), plus CheckV viral genes
import sys, os, csv, glob
ds, bindirs = sys.argv[1], sys.argv[2:]
vir = {}
for r in csv.DictReader(open(f'{ds}/mge/genomad/virus_summary.tsv'), delimiter='\t'):
    c = r['seq_name'].split('|')[0]
    vir[c] = vir.get(c, 0) + int(r['length'])
cv = {}
p = f'{ds}/mge/checkv/quality_summary.tsv'
if os.path.exists(p):
    for r in csv.DictReader(open(p), delimiter='\t'):
        cv[r['contig_id'].split('|')[0]] = (int(r['viral_genes'] or 0), int(r['host_genes'] or 0))
w = csv.writer(sys.stdout, delimiter='\t')
w.writerow(['bin', 'bp', 'viral_bp', 'viral_frac', 'n_contigs', 'viral_contigs', 'checkv_viral_genes', 'checkv_host_genes'])
for d in bindirs:
    for f in sorted(glob.glob(f'{d}/*.fa')) + sorted(glob.glob(f'{d}/*.fasta')):
        L = {}; cur = None
        for line in open(f):
            if line[0] == '>': cur = line[1:].split()[0]; L[cur] = 0
            else: L[cur] += len(line.strip())
        bp = sum(L.values()); vb = sum(min(vir[c], L[c]) for c in L if c in vir)
        vg = sum(cv[c][0] for c in L if c in cv); hg = sum(cv[c][1] for c in L if c in cv)
        w.writerow([os.path.basename(f).rsplit('.', 1)[0], bp, vb, round(vb / bp, 4) if bp else 0, len(L), sum(c in vir for c in L), vg, hg])
