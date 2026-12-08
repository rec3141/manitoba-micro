#!/usr/bin/env python3
"""Write one JSON dossier per on-slide MAG (tools/data/dossiers/<mag>.json) for the chat-writing agents."""
import os, re, csv, json, gzip
H = os.path.dirname(os.path.abspath(__file__)); D = os.path.join(H, 'data'); OUT = os.path.join(D, 'dossiers')
os.makedirs(OUT, exist_ok=True)
t = open(os.path.join(H, '..', 'js', 'data-real.js')).read()
real = json.loads(t[t.index('{'):t.rstrip().rstrip(';').rindex('}') + 1])
cat = open(os.path.join(H, '..', 'js', 'data.js')).read()
tsv = lambda f: {r['mag']: r for r in csv.DictReader(open(os.path.join(D, f)), delimiter='\t')}
info, bakta, ko = tsv('mag_info.tsv'), tsv('mag_bakta_traits.tsv'), tsv('mag_traits.tsv')
extra = json.load(gzip.open(os.path.join(D, 'mag_dossier_extra.json.gz')))
k = json.load(open(os.path.join(D, 'microscape', 'kegg_heatmap.json')))
mods = {m: row for m, row in zip(k['mag_ids'], k['matrix'])}
NOTABLE = re.compile(r'flagell|chemotaxis|pil[iu]|gliding|gas vesicle|rhodopsin|photosystem|phycobili|bacteriochlorophyll|chlorophyll|carotenoid|'
                     r'nitrogenase|urease|nitrate|nitrite|ammonia|methane|methanol|sulfide|sulfur (oxygenase|dioxygenase|carrier)|thiosulfate|sulfite (reductase|oxidase)|sulfate adenylyl|(?<!de)hydrogenase|'
                     r'CRISPR|Cas\d|restriction|toxin|antitoxin|phage|prophage|integrase|transposase|antibiotic|lactamase|efflux|multidrug|'
                     r'mercury|arsen|copper|cadmium|zinc|cobalt|ferric|ferrous|ferritin|iron (ABC )?transport|siderophore|magnet|vitamin|cobalamin|B12|thiamin|biotin|'
                     r'cold.shock|heat.shock|spore|S-layer|capsule|polyphosphate|glycogen|PHB|polyhydroxy|catalase|superoxide|'
                     r'chitin|cellulase|xylan|alginate|laminarin|pectin|starch|amylase|agarase|peptidase|protease|lipase|'
                     r'phosphonate|phosphate (ABC )?transport|PhoU|Pst[ABCS]|light-harvesting|circadian|kai[ABC]|microcystin|geosmin|bacteriocin|lantibiotic|quorum', re.I)
def catalogue_entry(like):
    m = re.search(r'\b' + like + r':\s*\{(.*?)\n\s*\},?\n', cat, re.S)
    return m.group(1)[:2500] if m else None
n = 0
for mag, T in real['taxa'].items():
    slides = []
    for s in real['samples']:
        if mag in s['mix']:
            rank = sorted(s['mix'], key=lambda x: -s['mix'][x]).index(mag) + 1
            slides.append(dict(slide=s['name'], where=s['where'], percent_of_cells=round(100 * s['mix'][mag] / sum(s['mix'].values()), 3),
                               rank=rank, of=len(s['mix']), sites=sorted({p['name'] for p in s.get('sites', [])})[:12]))
    I, X = info.get(mag, {}), extra.get(mag, {})
    row = mods.get(mag)
    dossier = dict(
        mag=mag, nickname=T.get('nickname'), display_name=T['name'], domain=T['domain'], phylum=T['group'], gtdb=T['lineage'],
        catalogue_like=T.get('like'), catalogue_entry=catalogue_entry(T['like']) if T.get('like') else None,
        quality={kk: I.get(kk) for kk in I if kk != 'mag'},
        assembly=dict(contigs=X.get('contigs'), length_bp=X.get('length'), n50=X.get('n50'), proteins=X.get('n_cds'),
                      hypothetical_or_unknown=X.get('n_hypothetical')),
        slides=slides,
        game_phenotype={kk: T.get(kk) for kk in ('morph', 'move', 'flagella', 'genes', 'gas', 'photo', 'pili', 'rhodo', 'noHet') if T.get(kk) is not None},
        marker_gene_counts_bakta={kk: vv for kk, vv in bakta.get(mag, {}).items() if kk != 'mag'},
        marker_genes_kofam_present_of_total={kk: vv for kk, vv in ko.get(mag, {}).items() if kk not in ('mag', 'n_proteins')},
        kegg_modules_completeness={n_: round(v, 2) for n_, v in zip(k['module_names'], row) if v > 0} if row else {},
        kegg_decoder_functions=X.get('kegg_decoder', {}),
        biosynthetic_gene_clusters=X.get('bgc', []),
        cazymes_top_families=X.get('cazy', {}), cazyme_substrates=X.get('cazy_substrates', {}),
        ecosystem_services=X.get('services', []),
        notable_products=[p for p in X.get('products', []) if NOTABLE.search(p)][:220],
        gene_symbol_count=len(X.get('gene_symbols', [])),
    )
    json.dump(dossier, open(os.path.join(OUT, mag + '.json'), 'w'), indent=1)
    n += 1
print('dossiers', n)
