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
HOUSEKEEPING = re.compile(r'glycolysis|gluconeogenesis|TCA Cycle|F-type ATPase|NAD\(P\)H-quinone|Cytochrome c oxidase|pentose|Entner|'
                          r'^(serine|threonine|glycine|alanine|aspartate|glutamate|leucine|isoleucine|valine|lysine|arginine|histidine|methionine|'
                          r'cysteine|proline|tryptophan|tyrosine|phenylalanine|asparagine|glutamine)$|Sec-SRP|Twin Arginine|riboflavin|thiamin', re.I)


def pct(x):
    return f"{100 * float(x):.0f}%" if float(x) <= 1 else f"{float(x):.0f}%"


def pro_block(m):
    """Professional level: a technical card and fact sheet built directly from the MAG's dossier (no agent text)."""
    f = os.path.join(H, 'data', 'dossiers', m + '.json')
    if not os.path.exists(f):
        return None
    D = json.load(open(f)); Q = D.get('quality', {}); A = D.get('assembly', {})
    lin = (D.get('gtdb') or Q.get('classification') or '').replace(';s__', ';s__').split(';')
    lin = [x for x in lin if x[3:]]
    taxon = lin[-1][3:] if lin else D.get('display_name', '')
    size = float(Q.get('genome_size') or A.get('length_bp') or 0) / 1e6
    hyp = A.get('hypothetical_or_unknown'); cds = A.get('proteins')
    rank = {'s': 'species', 'g': 'genus', 'f': 'family', 'o': 'order', 'c': 'class', 'p': 'phylum'}.get(lin[-1][:1] if lin else '', 'lineage')
    summary = (f"{taxon} ({rank}). MAG {pct(float(Q.get('completeness', 0)) / 100)} complete, "
               f"{float(Q.get('contamination', 0)):.1f}% contamination (CheckM2); {size:.2f} Mb in {A.get('contigs', '?')} contigs"
               f"{f" (N50 {A['n50'] / 1000:.0f} kb)" if A.get('n50') else ''}, GC {pct(Q.get('gc', 0))}"
               f"{f', {cds:,} CDS ({100 * hyp / cds:.0f}% hypothetical)' if cds and hyp is not None else ''}.")
    mods = D.get('kegg_modules_completeness', {})
    full = [k for k, v in sorted(mods.items(), key=lambda x: -x[1]) if v >= 0.999]
    near = [f"{k} ({pct(v)})" for k, v in sorted(mods.items(), key=lambda x: -x[1]) if 0.66 <= v < 0.999]
    kd = [f"{k} ({pct(v)})" for k, v in sorted(D.get('kegg_decoder_functions', {}).items(), key=lambda x: -x[1]) if v >= 0.75 and not HOUSEKEEPING.search(k)]
    bgc = D.get('biosynthetic_gene_clusters', [])
    bk = {k: v for k, v in D.get('marker_gene_counts_bakta', {}).items() if k != 'n_cds' and str(v) not in ('0', '')}
    ko = {k: v for k, v in D.get('marker_genes_kofam_present_of_total', {}).items() if not str(v).startswith('0/')}
    caz = D.get('cazymes_top_families', {}); sub = D.get('cazyme_substrates', {})
    es = D.get('ecosystem_services', [])
    facts = ['Lineage (GTDB): ' + ' › '.join(lin) + '.']
    if full or near:
        facts.append('KEGG modules complete: ' + (', '.join(full[:10]) or 'none') + ('. Partial: ' + ', '.join(near[:6]) if near else '') + '.')
    if kd:
        facts.append('KEGG-Decoder functions (≥75%, housekeeping omitted): ' + ', '.join(kd[:10]) + '.')
    if bk or ko:
        facts.append('Marker genes, Bakta product/Pfam counts: ' + ', '.join(f"{k.replace('_', ' ')} {v}" for k, v in bk.items())
                     + ('; KOfam markers present: ' + ', '.join(f"{k.replace('_', ' ')} {v}" for k, v in ko.items()) if ko else '') + '.')
    if bgc:
        facts.append(f"{len(bgc)} antiSMASH region{'s' if len(bgc) != 1 else ''}: " + '; '.join(
            f"{b.get('type')}" + (f" (like {b['similar_to']}, {b.get('similarity')}%)" if b.get('similar_to') else '') + (f", {b['kb']} kb" if b.get('kb') else '') for b in bgc[:6]) + '.')
    if caz:
        facts.append('CAZymes (dbCAN), top families: ' + ', '.join(f'{k} ×{v}' for k, v in list(caz.items())[:10])
                     + ('; predicted substrates: ' + ', '.join(f'{k} ({v})' for k, v in sub.items() if k != '-') if sub else '') + '.')
    if es:
        facts.append('Ecosystem-service gene scores (ecossdb): ' + ', '.join(f"{e['name']} {e['score']:.2f}" for e in es[:4]) + '.')
    sl = D.get('slides', [])
    if sl:
        facts.append('Abundance: ' + '; '.join(f"{x['slide']} {x['percent_of_cells']}% of cells (rank {x['rank']} of {x['of']})" for x in sl) + '.')
    chips = [k for k in full if len(k) <= 34][:6] + [b.get('type').split(',')[0] for b in bgc[:3] if b.get('type')]
    chips = list(dict.fromkeys(chips))[:8]
    qs = ['How complete is your genome, and what could be missing?', 'Which metabolic pathways are complete in you?',
          'What biosynthetic gene clusters do you carry?' if bgc else 'Which marker genes define your lifestyle?',
          'How do you differ from your closest cultured relatives?']
    return dict(hello=summary, chips=chips, facts=facts, questions=qs)


ok = bad = 0
for f in sorted(glob.glob(os.path.join(H, 'chat', '*.json'))):
    if subprocess.run([sys.executable, os.path.join(H, 'check_chat.py'), f], stdout=subprocess.DEVNULL).returncode:
        print('skip (fails check):', os.path.basename(f)); bad += 1; continue
    d = json.load(open(f)); m = d['mag']
    if m in renames:  # nickname changed after the agents wrote the text (to keep names unique)
        d = rename(d, renames[m]['old'], renames[m]['new'])
    d['gene_symbols'] = extra.get(m, {}).get('gene_symbols', [])
    P = pro_block(m)
    if P:
        d['bands']['pro'] = dict(hello=P['hello'], chips=P['chips'], facts=P['facts'])
        d['questions']['pro'] = P['questions']
    with open(os.path.join(OUT, m + '.js'), 'w') as o:
        o.write('(window.MM_MAGINFO = window.MM_MAGINFO || {})[' + json.dumps(m) + '] = ' + json.dumps(d, ensure_ascii=False, separators=(',', ':')) + ';\n')
    ok += 1
print(f'wrote {ok} js/mags files, skipped {bad}')
