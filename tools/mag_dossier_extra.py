#!/usr/bin/env python3
"""Per-representative-MAG extras for the chat dossiers (Grex, stdlib).

Usage: mag_dossier_extra.py <mag_analysis_dir> <out.json> [reps_dir]
(reps_dir: output of run-reps-metabolism-grex.sh; its per_mag/ and kegg_decoder_output.tsv are used when present)
Collects: KEGG-Decoder function completeness (>0), antiSMASH regions, dbCAN CAZyme families and
substrates, ecosystem-service scores (ecossdb), and Bakta gene symbols / named products / GC / N50.
"""
import os, sys, glob, json, csv, collections
src, out = sys.argv[1], sys.argv[2]
REPS = sys.argv[3] if len(sys.argv) > 3 else None
M = os.path.join(src, 'metabolism')
c2m, clen = {}, {}
for f in glob.glob(os.path.join(src, 'binning/derep/representatives/*.fa')):
    m = os.path.basename(f)[:-3]; cur = None
    for line in open(f):
        if line[0] == '>':
            cur = line[1:].split()[0]; c2m[cur] = m; clen[cur] = 0
        else:
            clen[cur] += len(line.strip())
mags = sorted(set(c2m.values()))
D = {m: {'contigs': 0, 'kegg_decoder': {}, 'bgc': [], 'cazy': collections.Counter(), 'cazy_substrates': collections.Counter(),
         'services': [], 'genes': set(), 'products': collections.Counter(), 'n_cds': 0, 'n_hypothetical': 0} for m in mags}
for c, m in c2m.items():
    D[m]['contigs'] += 1
# protein -> MAG from per-MAG tables
p2m = {}
for m in mags:
    f = os.path.join(M, 'per_mag/per_mag', m + '.tsv')
    if REPS and os.path.exists(os.path.join(REPS, 'per_mag', m + '.tsv')):
        f = os.path.join(REPS, 'per_mag', m + '.tsv')
    if os.path.exists(f):
        with open(f) as fh:
            next(fh)
            for line in fh:
                p2m[line.split('\t', 1)[0]] = m
# KEGG-Decoder
alias = {m.replace('_', '-'): m for m in mags}  # KEGG-Decoder genome names use '-' for '_'
for kd in [os.path.join(M, 'kegg_decoder/kegg_decoder_output.tsv')] + ([os.path.join(REPS, 'kegg_decoder_output.tsv')] if REPS else []):
  if not os.path.exists(kd):
    continue
  with open(kd) as fh:
    hdr = next(fh).rstrip('\n').split('\t')
    for line in fh:
        f = line.rstrip('\n').split('\t'); name = f[0].lstrip('-'); name = name if name in D else alias.get(name, name)
        if name in D:
            D[name]['kegg_decoder'] = {h: round(float(v), 2) for h, v in zip(hdr[1:], f[1:]) if v.strip() and float(v) > 0}
# antiSMASH
for r in csv.DictReader(open(os.path.join(M, 'antismash/antismash_summary.tsv')), delimiter='\t'):
    m = c2m.get(r['contig'])
    if m:
        D[m]['bgc'].append({'type': r['type'], 'similar_to': None if r['most_similar_known_cluster'] == 'NA' else r['most_similar_known_cluster'],
                            'similarity': None if r['similarity'] == 'NA' else r['similarity'], 'kb': round((int(r['end']) - int(r['start'])) / 1000, 1)})
# dbCAN
for r in csv.DictReader(open(os.path.join(M, 'dbcan/overview.tsv')), delimiter='\t'):
    m = p2m.get(r['Gene ID'])
    if m and r.get('#ofTools', '0') >= '2':
        for fam in r['Recommend Results'].split('|'):
            D[m]['cazy'][fam.split('_')[0]] += 1
        sub = r.get('Substrate', '-')
        if sub and sub != '-':
            for s in sub.replace(';', ',').split(','):
                if s.strip():
                    D[m]['cazy_substrates'][s.strip()] += 1
# ecosystem services
for r in csv.DictReader(open(os.path.join(M, 'ecossdb/es_per_mag.tsv')), delimiter='\t'):
    if r['entity_id'] in D:
        D[r['entity_id']]['services'].append({'name': r['es_name'], 'genes': int(r['gene_count']), 'score': float(r['weighted_score']), 'role': r['functional_roles']})
# Bakta gene symbols and products
with open(os.path.join(src, 'annotation/bakta/basic/annotation.tsv')) as fh:
    for line in fh:
        if line[0] == '#':
            continue
        f = line.rstrip('\n').split('\t')
        m = c2m.get(f[0])
        if m is None or len(f) < 8 or f[1] != 'cds':
            continue
        d = D[m]; d['n_cds'] += 1
        if f[6]:
            d['genes'].add(f[6])
        p = f[7]
        if p.startswith('hypothetical') or 'domain-containing protein' in p or 'DUF' in p:
            d['n_hypothetical'] += 1
        else:
            d['products'][p] += 1
res = {}
for m, d in D.items():
    lens = sorted((clen[c] for c, mm in c2m.items() if mm == m), reverse=True); tot = sum(lens); acc = 0; n50 = 0
    for L in lens:
        acc += L
        if acc >= tot / 2:
            n50 = L; break
    res[m] = dict(contigs=d['contigs'], length=tot, n50=n50, n_cds=d['n_cds'], n_hypothetical=d['n_hypothetical'],
                  kegg_decoder=d['kegg_decoder'], bgc=d['bgc'], cazy=dict(d['cazy'].most_common(40)),
                  cazy_substrates=dict(d['cazy_substrates'].most_common(20)),
                  services=sorted(d['services'], key=lambda x: -x['score'])[:15],
                  gene_symbols=sorted(d['genes']), products=sorted(d['products']))
json.dump(res, open(out, 'w'))
print('wrote', len(res), file=sys.stderr)
