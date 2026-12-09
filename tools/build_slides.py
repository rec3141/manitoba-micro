#!/usr/bin/env python3
"""Build real slides for Manitoba Micro from MAG abundances.

Usage: build_slides.py [--dry-run]
Builds every fetched dataset in tools/datasets.json (k and slide ids from there, slide names from
tools/slide_names_<dataset>.json) in one run, so nicknames stay unique across the whole game.

For each cluster of water samples (Ward linkage on Hellinger-transformed abundance) the slide holds the
cluster's mean relative abundance profile, cut to the most abundant MAGs that together
make up 95% of cells and renormalised. Every MAG becomes a microbe: its look and
movement come from its GTDB lineage (a hand-written catalogue genus when we have one,
otherwise a per-phylum template) until genotype-driven phenotypes replace them.

Writes js/data-real.js (window.MM_REAL) and tools/data/<dataset>/{slides,slide_members}.tsv.
"""
import sys, os, re, json, csv, colorsys, zlib, collections
import numpy as np
from scipy.cluster.hierarchy import linkage, fcluster
from scipy.spatial.distance import pdist

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from cluster_samples import load, keep_samples, taxon, MIN_DEPTH, MIN_CLUSTER  # noqa: E402
from mmdata import DATASETS, ddir, available, merged_tsv, merged_extra, merged_modules  # noqa: E402

TOP = 0.95
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# GTDB genus -> hand-written catalogue entry in js/data.js
LIKE_GENUS = {
    'Limnohabitans': 'limno', 'Polynucleobacter': 'polynuc', 'Caulobacter': 'caulo', 'Flavobacterium': 'flavo',
    'Fluviicola': 'fluvi', 'Nanopelagicus': 'nanopel', 'Planktophila': 'nanopel', 'Verrucomicrobium': 'verruco',
    'Planctopirus': 'plancto', 'Synechococcus': 'synecho', 'Cyanobium': 'synecho', 'Microcystis': 'microcystis',
    'Dolichospermum': 'dolicho', 'Aphanizomenon': 'dolicho', 'Bacillus': 'bacillus', 'Desulfovibrio': 'desulfo',
    'Limnocylindrus': 'limnocyl', 'Nitrospira': 'nitrospira', 'Bdellovibrio': 'bdello', 'Spirochaeta': 'spiro',
    'Omnitrophus': 'omni', 'Nitrosarchaeum': 'archie',
}
# the catalogue's motion/morph for 'like' microbes (mirrors js/data.js)
LIKE_MOVE = {'limno': 'swim', 'polynuc': 'drift', 'caulo': 'swim', 'flavo': 'glide', 'fluvi': 'glide', 'nanopel': 'drift',
             'verruco': 'drift', 'plancto': 'swim', 'synecho': 'drift', 'microcystis': 'drift', 'dolicho': 'drift',
             'bacillus': 'swim', 'desulfo': 'swim', 'limnocyl': 'drift', 'nitrospira': 'drift', 'bdello': 'dart',
             'spiro': 'corkscrew', 'omni': 'north', 'archie': 'drift'}
LIKE_MORPH = {'dolicho': 'filament', 'bacillus': 'spore'}
LIKE_FAMILY = {'Nanopelagicaceae': 'nanopel', 'Nostocaceae': 'dolicho', 'Microcystaceae': 'microcystis',
               'Cyanobiaceae': 'synecho', 'Bdellovibrionaceae': 'bdello', 'Nitrosopumilaceae': 'archie'}

# phylum templates: body, movement and a few true, kid-level facts
P = {
 'Pseudomonadota': dict(morph='rod', len=1.4, wid=0.6, move='swim', amp=14, speed=1.0, flagella='polar', mood='happy',
    traits=['swimmer', 'big family'], nick='Proteo',
    facts=['Pseudomonadota (proteobacteria) is the biggest group of bacteria, full of busy swimmers.',
           'Many members break down sugars and other food dissolved in lake water.']),
 'Bacteroidota': dict(morph='rod', len=2.2, wid=0.55, move='glide', amp=6, speed=0.45, flagella='none', mood='cool',
    traits=['glider', 'recycler'], nick='Bacto',
    facts=['Bacteroidota are expert recyclers that break down big molecules from dead algae.',
           'Many of them glide over surfaces instead of swimming.']),
 'Actinomycetota': dict(morph='vibrio', len=0.9, wid=0.4, move='drift', amp=0.6, speed=0.5, flagella='none', mood='sparkle',
    traits=['tiny', 'super common'], nick='Acti',
    facts=['Actinomycetota include some of the tiniest and most common bacteria in lakes.',
           'Their relatives in soil make many of the antibiotics we use as medicines.']),
 'Verrucomicrobiota': dict(morph='coccus', len=1.1, wid=1.1, move='drift', amp=0.6, speed=0.3, flagella='none', mood='happy',
    traits=['sugar specialist'], nick='Verru',
    facts=['Verrucomicrobiota means "warty microbes".', 'Many eat complex sugars that algae make.']),
 'Planctomycetota': dict(morph='budding', len=1.8, wid=1.3, move='drift', amp=0.6, speed=0.3, flagella='none', mood='happy',
    traits=['buds instead of splitting'], nick='Plancto',
    facts=['Planctomycetes reproduce by budding instead of splitting in two.',
           'Some relatives can eat ammonium without any oxygen.']),
 'Cyanobacteriota': dict(morph='coccus', len=1.2, wid=1.2, move='drift', amp=0.5, speed=0.3, flagella='none', mood='sparkle',
    traits=['sunlight powered', 'makes oxygen'], nick='Cyano',
    facts=['Cyanobacteria make their own food from sunlight and give off oxygen.',
           'They were the first living things to fill Earth\'s air with oxygen.']),
 'Bacillota': dict(morph='spore', len=2.4, wid=0.8, move='swim', amp=12, speed=0.8, flagella='peri', mood='cool',
    traits=['survivor spores'], nick='Firmi',
    facts=['Many Bacillota can make tough spores that survive drying and boiling.']),
 'Desulfobacterota': dict(morph='vibrio', len=1.8, wid=0.6, move='swim', amp=20, speed=1.4, flagella='polar', mood='fierce',
    traits=['breathes sulfate', 'no oxygen please'], nick='Sulfy',
    facts=['Desulfobacterota breathe sulfate instead of oxygen.',
           'They make the rotten-egg smell in lake mud.']),
 'Chloroflexota': dict(morph='rod', len=2.6, wid=0.8, move='drift', amp=0.5, speed=0.3, flagella='none', mood='sleepy',
    traits=['deep water lover'], nick='Flexi',
    facts=['Some Chloroflexota grow as long chains; others like deep, cold lake water.']),
 'Nitrospirota': dict(morph='vibrio', len=1.7, wid=0.5, move='drift', amp=0.5, speed=0.3, flagella='none', mood='cool',
    traits=['nitrogen recycler'], nick='Nitro',
    facts=['Nitrospirota turn nitrogen waste into nitrate that algae and plants can use.']),
 'Bdellovibrionota': dict(morph='vibrio', len=1.0, wid=0.4, move='dart', amp=40, speed=3.0, flagella='polar', mood='fierce',
    traits=['predator', 'super fast'], nick='Bdelly',
    facts=['Bdellovibrionota include predators that hunt and eat other bacteria.']),
 'Patescibacteriota': dict(morph='tiny', len=0.45, wid=0.45, move='hitch', amp=0, speed=1.0, flagella='none', mood='sparkle',
    traits=['ultra-small', 'rides on a host'], nick='Patty',
    facts=['Patescibacteria are some of the smallest cells known.',
           'Many live stuck to other bacteria and borrow what they need.']),
 'Acidobacteriota': dict(morph='rod', len=1.4, wid=0.6, move='drift', amp=0.5, speed=0.3, flagella='none', mood='shy',
    traits=['slow and steady'], nick='Acido',
    facts=['Acidobacteriota grow slowly and are very common in soil and sediment.']),
 'Gemmatimonadota': dict(morph='budding', len=1.4, wid=1.0, move='drift', amp=0.5, speed=0.3, flagella='none', mood='shy',
    traits=['buds'], nick='Gemma',
    facts=['Gemmatimonadota can divide by budding, a bit like yeast.']),
 'Armatimonadota': dict(morph='rod', len=1.6, wid=0.6, move='drift', amp=0.5, speed=0.3, flagella='none', mood='shy',
    traits=['mysterious'], nick='Armi',
    facts=['Armatimonadota were only discovered recently and are still poorly understood.']),
 'Spirochaetota': dict(morph='spiral', len=8, wid=0.5, move='corkscrew', amp=18, speed=0.9, flagella='inside', mood='happy',
    traits=['corkscrew body'], nick='Corky',
    facts=['Spirochetes have their flagella inside the cell and spin like a corkscrew.']),
 'Chlamydiota': dict(morph='double', len=0.7, wid=0.7, move='drift', amp=0.4, speed=0.3, flagella='none', mood='shy',
    traits=['lives inside other cells'], nick='Clammy',
    facts=['Chlamydiota live inside other cells, such as amoebae.']),
 'Omnitrophota': dict(morph='magneto', len=2.0, wid=1.5, move='north', amp=16, speed=0.6, flagella='tuft', mood='sparkle',
    traits=['built-in compass'], nick='Compass',
    facts=['Some Omnitrophota carry chains of magnet crystals and line up with Earth\'s magnetic field.']),
 'Campylobacterota': dict(morph='spiral', len=3, wid=0.5, move='swim', amp=16, speed=1.2, flagella='polar', mood='fierce',
    traits=['spiral swimmer'], nick='Campy',
    facts=['Campylobacterota are spiral-shaped and swim fast with a flagellum at each end.']),
 'Thermoproteota': dict(morph='squircle', len=1.0, wid=0.8, move='drift', amp=0.4, speed=0.3, flagella='none', mood='sparkle',
    traits=['not a bacterium!'], nick='Archie',
    facts=['Archaea are a whole separate domain of life from bacteria.']),
}
# genus-level fixes where the phylum template would be wrong (true, kid-level facts)
THREAD = dict(morph='filament', noHet=True, len=14, wid=1.6, move='drift', amp=1.5, speed=0.12, flagella='none', mood='cool',
              traits=['long thread of cells', 'makes food from sunlight'],
              facts=['It grows as a thread of cells joined end to end.', 'Like plants, it uses sunlight to make food and gives off oxygen.'])
FAMILY_MORPH = {f: THREAD for f in ('Microcoleaceae', 'Nostocaceae', 'Phormidiaceae', 'Oscillatoriaceae', 'Leptolyngbyaceae',
                                    'Pseudanabaenaceae', 'Coleofasciculaceae', 'Aphanizomenonaceae', 'Geitlerinemaceae')}
ORDER_MORPH = {o: THREAD for o in ('Leptolyngbyales', 'Pseudanabaenales', 'Oscillatoriales')}
CLASS_MORPH = {'Phycisphaerae': dict(morph='coccus', len=1.4, wid=1.4)}
GENUS = {
 'Prosthecobacter': dict(morph='stalked', len=2.2, wid=0.7, move='drift', amp=0.8, speed=0.3, flagella='none',
    traits=['has a stalk'], facts=['Prosthecobacter grows a thin stalk, a stretched-out part of its own cell.']),
 'Planktothrix': dict(morph='filament', noHet=True, len=16, wid=1.8, move='drift', amp=1.5, speed=0.12, flagella='none', mood='cool',
    traits=['long thread', 'floats with gas bubbles', 'bloom maker'],
    facts=['Planktothrix grows as long threads of cells.', 'It uses gas vesicles to float at the depth it likes best.',
           'In blooms some strains make toxins, so very green water can be unsafe.']),
 'Pelagibacter': dict(morph='vibrio', len=0.8, wid=0.25, move='drift', amp=0.6, speed=0.4, flagella='none', mood='sparkle',
    traits=['tiny', 'ocean superstar'],
    facts=['Pelagibacter (SAR11) may be the most common kind of cell in the ocean.',
           'Its genome is one of the smallest of any free-living cell.']),
 'Exiguobacterium': dict(morph='rod', len=1.6, wid=0.8, move='swim', amp=12, speed=0.8, flagella='peri', mood='cool',
    traits=['tough', 'lives almost anywhere'],
    facts=['Relatives of Exiguobacterium live everywhere from permafrost to hot springs.']),
}
for g in ('Pseudanabaena', 'Limnothrix', 'Planktolyngbya'):
    GENUS[g] = dict(GENUS['Planktothrix'], facts=[f'{g} grows as threads of cells and makes its food from sunlight.'])
DEFAULT = dict(morph='rod', len=1.2, wid=0.6, move='drift', amp=0.5, speed=0.3, flagella='none', mood='shy',
               traits=['mystery microbe'], nick='Mystery',
               facts=['This group is so little studied that scientists know it mostly from its DNA.'])
CODE_NICKS = ['Mochi', 'Pip', 'Zuzu', 'Bloop', 'Taro', 'Kiki', 'Nori', 'Bean', 'Fizz', 'Tuli', 'Wisp', 'Dot', 'Pebble',
              'Sprout', 'Bubbles', 'Ziggy', 'Momo', 'Jelly', 'Puff', 'Nib', 'Lumi', 'Peppy', 'Tiko', 'Boba']


def lineage(c):
    out = {}
    for part in c.split(';'):
        if '__' in part:
            r, n = part.split('__', 1)
            out[r] = n
    return out


def clean(n):
    return re.sub(r'_[A-Z]+$', '', n or '')


def is_code(n):  # GTDB placeholder names such as JAAUUE01, UBA2361, SXYR01
    return not n or bool(re.search(r'\d', n)) or n.isupper()


def nickname(base, mag):
    if is_code(base):
        return CODE_NICKS[zlib.crc32(mag.encode()) % len(CODE_NICKS)]
    m = re.match(r'([^aeiouy]*[aeiouy]+[^aeiouy]?)', base.lower())
    syl = (m.group(1) if m else base[:3]).capitalize()
    if syl[-1] in 'aeiouy':
        return syl + 'bo' if len(syl) < 3 else syl
    return syl + (syl[-1] + 'y' if len(syl) <= 3 else 'i')


def color(i, n):
    h = (i * 0.618033988749895) % 1.0
    l, s = (0.66, 0.8) if i % 3 else (0.6, 0.9)
    r, g, b = colorsys.hls_to_rgb(h, l, s)
    return '#%02x%02x%02x' % (int(r * 255), int(g * 255), int(b * 255))


def microbe(mag, info, idx, total, G=None):
    row = info.get(mag, {})
    L = lineage(row.get('classification', ''))
    phy = clean(L.get('p', ''))
    phy_key = next((k for k in P if phy.startswith(k)), None)
    T = dict(P.get(phy_key, DEFAULT))
    genus, fam = clean(L.get('g', '')), clean(L.get('f', ''))
    for rank_key, table in (('c', CLASS_MORPH), ('o', ORDER_MORPH), ('f', FAMILY_MORPH)):
        if clean(L.get(rank_key, '')) in table:
            T.update(table[clean(L.get(rank_key, ''))])
    if genus in GENUS:
        T.update(GENUS[genus])
    best = next((n for n in (genus, fam, clean(L.get('o', '')), clean(L.get('c', ''))) if n), phy or 'Bacteria')
    named = not is_code(best)
    display = best if named else f'"{best}"'
    rank = 'g' if best == genus else 'f' if best == fam else 'o' if best == clean(L.get('o', '')) else 'c'
    like = LIKE_GENUS.get(genus) or LIKE_FAMILY.get(fam)
    nick = nickname(best if named else '', mag)
    domain = 'Archaea' if L.get('d') == 'Archaea' else 'Bacteria'
    gs = row.get('genome_size', 'NA')
    genome_mb = round(float(gs) / 1e6, 1) if gs not in ('NA', '') else None
    comp = row.get('completeness', 'NA')
    facts = list(T['facts'])
    if not named:
        facts.insert(0, f'It is so new to science that it only has a code name: {best}.')
    rank_word = {'g': '', 'f': ' family', 'o': ' order', 'c': ' class'}[rank]
    who = f"a {display}{rank_word} microbe" if rank != 'g' else f"a {display}"
    e = dict(name=display + ('' if rank == 'g' else rank_word), nickname=nick, group=phy or 'unknown', domain=domain,
             color=color(idx, total), mag=mag, lineage=row.get('classification', 'NA'),
             hello=(f"Hi, I'm {nick}! I'm {who} from the {phy or 'microbe'} group. "
                    + ("Scientists don't even have a proper name for me yet!" if not named else "")).strip(),
             facts=facts, traits=list(T['traits']), genomeMb=genome_mb)
    genes = genotype(mag, phy, *G, lineage=row.get('classification', '')) if G else []
    if like:  # a catalogue microbe: keep its hand-written story, add this MAG's identity and genes
        L0 = dict(like=like, name=e['name'], group=e['group'], domain=domain, color=e['color'], mag=mag,
                  lineage=e['lineage'], genomeMb=genome_mb,
                  move=LIKE_MOVE.get(like, 'drift'))
        out = apply_genotype(L0, genes, phy, LIKE_MORPH.get(like, ''))
        if out['move'] == LIKE_MOVE.get(like):
            del out['move']  # unchanged: keep the catalogue's own motion settings
        return out
    else:
        for k in ('morph', 'len', 'wid', 'move', 'amp', 'speed', 'flagella', 'mood', 'noHet'):
            if k in T:
                e[k] = T[k]
        if genome_mb and T['morph'] in ('rod', 'coccus', 'vibrio', 'spore', 'budding'):
            f = max(0.75, min(1.4, (genome_mb / 3.5) ** 0.3))  # bigger genomes, slightly bigger cells
            e['len'], e['wid'] = round(T['len'] * f, 2), round(T['wid'] * f, 2)
    return apply_genotype(e, genes, phy, e.get("morph", "")) if G else e


def site_table(D):
    """flowcell_barcode -> site row from the merged run metadata (tools/data/<dataset>/site_latlon.tsv)."""
    f = os.path.join(D, 'site_latlon.tsv')
    if not os.path.exists(f):
        return {}
    return {r['flow_cell'] + '_' + r['barcode']: r for r in csv.DictReader(open(f), delimiter='\t')}


def site_label(r):
    n = (r.get('site') or '').strip()
    if not n or n.lower() in ('freshwater', '?'):
        return 'Sampling site'
    return n if len(n) > 4 and not re.fullmatch(r'[A-Z0-9_.\- ]+', n) else f'Station {n}'


def slide_sites(members, sites):
    """Map points at the recorded coordinates (not rounded); samples taken at the same spot are pooled."""
    pts = collections.OrderedDict()
    for smp in members:
        r = sites.get(smp)
        if not r or not r.get('lat'):
            continue
        key = (round(float(r['lat']), 6), round(float(r['lon']), 6))  # 6 dp only drops float noise
        p = pts.setdefault(key, {'lat': key[0], 'lon': key[1], 'n': 0, 'names': collections.Counter()})
        p['n'] += 1
        p['names'][site_label(r)] += 1
    return [{'lat': p['lat'], 'lon': p['lon'], 'n': p['n'], 'name': ' / '.join(n for n, _ in p['names'].most_common(2))}
            for p in pts.values()]


# ---------- genotype -> phenotype ----------
def load_genes():
    """Marker-gene evidence per MAG: Bakta product/Pfam counts, KofamScan KO counts, KEGG module completeness."""
    bakta, ko = merged_tsv('mag_bakta_traits.tsv'), merged_tsv('mag_traits.tsv')
    mods = merged_modules()[0]
    prods = {m: x.get('products', []) for m, x in merged_extra().items()}
    return bakta, ko, mods, prods


# kid-level wording for each gene-based trait: (chip, fact)
GENE_TEXT = {
    'flagellum': ('🌀 swims with a flagellum', 'My genome has the genes to build a flagellum, a tail that spins like a propeller.'),
    'chemotaxis': ('👃 smells food', 'I have chemotaxis genes, so I can "smell" food and steer toward it.'),
    'pili': ('🪝 grabby pili', 'I can grow pili, tiny hairs for grabbing onto things and pulling myself along.'),
    'gliding': ('🛷 glider', 'I have gliding genes: tiny conveyor belts on my surface pull me along.'),
    'gas': ('🎈 gas bubbles', 'I make gas vesicles, tiny protein balloons that help me float up toward the light.'),
    'rhodopsin': ('🌈 light-powered pump', 'I have a rhodopsin, a protein that uses light to power my cell, a cousin of the light sensors in your eyes.'),
    'oxygenic': ('🌿 makes oxygen', 'I carry photosystem genes, so I make food from sunlight and give off oxygen.'),
    'anoxygenic': ('🟣 purple light catcher', 'I catch sunlight with a purple pigment called bacteriochlorophyll, without making oxygen.'),
    'nif': ('🌬️ nitrogen fixer', 'I have nitrogenase genes, so I can turn nitrogen gas from the air into food.'),
    'spores': ('🛡️ makes spores', 'I can pack myself into a tough spore that survives drying and boiling.'),
    'crispr': ('🧬 CRISPR virus defense', 'My genome has CRISPR, a memory system that helps me fight off viruses.'),
    'nitrification': ('♻️ ammonia eater', 'I get my energy by turning ammonia into nitrite or nitrate.'),
    'sulfate': ('🥚 breathes sulfate', 'I can breathe sulfate instead of oxygen, which makes a rotten-egg smell.'),
    'denitrification': ('💨 breathes nitrate', 'When oxygen runs out I can breathe nitrate and turn it into nitrogen gas.'),
    'methanotroph': ('🔥 eats methane', 'I eat methane, a greenhouse gas, before it can escape into the air.'),
    'helio': ('🔦 mystery light protein', 'I have a heliorhodopsin, a light-catching protein whose job scientists are still trying to figure out.'),
    'sulfur_ox': ('🟡 sulfur eater', 'I get energy by turning sulfur compounds like thiosulfate into sulfate.'),
    'methanogen': ('🫧 makes methane', 'I make methane gas as I get my energy.'),
    'b12': ('💊 makes vitamin B12', 'I can make vitamin B12, which many of my neighbours need but cannot make.'),
    'drifter': ('🍃 drifter', 'My genome shows no swimming or gliding genes, so I drift wherever the water takes me.'),
}
GENE_ORDER = ['oxygenic', 'anoxygenic', 'nif', 'gas', 'rhodopsin', 'helio', 'flagellum', 'gliding', 'chemotaxis', 'pili', 'spores',
              'methanotroph', 'methanogen', 'nitrification', 'sulfate', 'sulfur_ox', 'denitrification', 'b12', 'crispr', 'drifter']


METHANOTROPH = re.compile(r'o__Methylococcales|f__Methylocystaceae|g__Methylo(cella|capsa|ferula)|c__Methylomirabilia|o__Methylacidiphilales')
AMMONIA_OX = re.compile(r'f__Nitrosomonadaceae|c__Nitrososphaeria|g__Nitrospira|g__Nitrosococcus')
SULFATE_REDUCER = re.compile(r'p__Desulfobacterota|g__Desulfotomaculum|g__Desulfosporosinus|c__Thermodesulfovibrionia')


def genotype(mag, phylum, bakta, ko, mods, prods=None, lineage=''):
    b, k, m = bakta.get(mag, {}), ko.get(mag, {}), mods.get(mag, {})
    P = (prods or {}).get(mag, [])
    has = lambda rx: sum(1 for x in P if re.search(rx, x, re.I))
    bacteroid = phylum.startswith('Bacteroidota')
    bi = lambda c: int(b.get(c, 0) or 0)
    kn = lambda c: int((k.get(c) or '0/1').split('/')[0])
    mc = lambda c: float(m.get(c, 0) or 0)
    g = set()
    if kn('flagellum') >= (8 if bacteroid else 6) or (not bacteroid and bi('flagellar') >= 6 and (bi('flagellin') or bi('motor') or kn('motor'))):
        g.add('flagellum')  # Bacteroidota glide; stray flagellin annotations there are not enough
    if kn('chemotaxis') >= 4 or bi('chemotaxis') >= 4:
        g.add('chemotaxis')
    if kn('pili') >= 3 or bi('pili') >= 6:
        g.add('pili')
    if bi('gliding') >= 3:
        g.add('gliding')
    if bi('gas_vesicle') >= 3:
        g.add('gas')
    # pump rhodopsins (proteo-, xantho-, actino-, bacterio-); heliorhodopsins are not pumps
    if kn('rhodopsin') >= 1 or has(r'^(?!.*helio).*rhodopsin'):
        g.add('rhodopsin')
    elif has(r'heliorhodopsin'):
        g.add('helio')
    if mc('M00161') >= 0.5 or bi('photosystem') >= 5 or kn('photosystem2') >= 1:
        g.add('oxygenic')
    elif kn('anoxygenic_photo') >= 2 or bi('reaction_center') >= 2:
        g.add('anoxygenic')
    # nitrogenase needs the structural genes (nifH + nifD/K), not lone look-alikes (ChlL/BchL, NifW...)
    nif_parts = sum(1 for rx in (r'nitrogenase iron protein', r'nitrogenase molybdenum-iron protein alpha',
                                  r'nitrogenase molybdenum-iron protein beta') if has(rx))
    if nif_parts >= 2 or kn('nitrogen_fixation') >= 3:
        g.add('nif')
    if phylum.startswith('Bacillota') and (bi('sporulation') >= 15 or kn('sporulation') >= 3):
        g.add('spores')
    if bi('crispr') >= 2:
        g.add('crispr')
    # amoABC and pmoABC share KEGG KOs: decide by lineage and Bakta product names
    mono = kn('ammonia_oxidation') >= 2 or mc('M00528') >= 0.5 or mc('M00174') >= 0.66
    if mono and (AMMONIA_OX.search(lineage) or has(r'^ammonia monooxygenase') >= 2):
        g.add('nitrification')
    elif mono and (METHANOTROPH.search(lineage) or has(r'particulate methane monooxygenase')):
        g.add('methanotroph')
    # Dsr runs backwards in sulfur oxidisers: only known sulfate-reducing lineages "breathe sulfate"
    dsr = mc('M00596') >= 0.66 or kn('sulfate_reduction') >= 2
    if dsr and SULFATE_REDUCER.search(lineage):
        g.add('sulfate')
    elif mc('M00595') >= 0.66 or dsr:
        g.add('sulfur_ox')
    if mc('M00529') >= 0.75:
        g.add('denitrification')
    if mc('M00567') >= 0.66:
        g.add('methanogen')
    if mc('M00120') >= 0.75:
        g.add('b12')
    if 'gliding' in g and bacteroid:
        g.discard('flagellum')
    if not g & {'flagellum', 'gliding', 'pili'}:
        g.add('drifter')
    return [x for x in GENE_ORDER if x in g]


def apply_genotype(e, genes, phylum, morph):
    """Fold gene evidence into the game fields: movement, flagella and visual cues."""
    special = e.get('move') in ('hitch', 'north', 'corkscrew')
    if not special:
        if 'flagellum' in genes:
            if e.get('move') not in ('swim', 'dart'):
                e.update(move='swim', amp=14, speed=0.9)
            if e.get('flagella', 'none') == 'none':
                e['flagella'] = 'peri' if phylum.startswith('Bacillota') else 'polar'
        else:
            e['flagella'] = 'none'
            if 'gliding' in genes:
                e.update(move='glide', amp=6, speed=0.45)
            elif e.get('move') in ('swim', 'dart', 'glide'):
                e.update(move='drift', amp=0.6, speed=0.3)
    if morph == 'spore' and 'spores' not in genes:
        e['morph'] = 'rod'
    if morph == 'filament' or e.get('like') == 'dolicho':
        # heterocysts (nitrogen-fixing cells in a thread) are a Nostocales speciality
        e['noHet'] = 'nif' not in genes or not re.search(r'o__Nostocales|f__Nostocaceae|f__Aphanizomenonaceae', e.get('lineage', ''))
    if 'gas' in genes: e['gas'] = True
    if 'rhodopsin' in genes: e['rhodo'] = True
    if 'pili' in genes: e['pili'] = True
    if 'oxygenic' in genes: e['photo'] = 'oxy'
    elif 'anoxygenic' in genes: e['photo'] = 'anoxy'
    e['genes'] = [GENE_TEXT[x][0] for x in genes]
    if 'hello' in e and genes and genes[0] != 'drifter':  # make the fallback greeting about this genome
        e['hello'] += ' ' + GENE_TEXT[genes[0]][1]
    e['geneFacts'] = [GENE_TEXT[x][1] for x in genes if x != 'drifter'][:3] or [GENE_TEXT['drifter'][1]]
    return e


SLIDE_COLORS = ['#6ec6ff', '#7ed957', '#ffb23f', '#ff7eb6', '#a77bff', '#2fd3c4', '#ff8a65', '#ffe14d']


SPARE_NICKS = ['Juniper', 'Biscuit', 'Waffle', 'Sprout', 'Comet', 'Noodle', 'Pickle', 'Maple', 'Sunny', 'Bubbles', 'Ziggy',
               'Poppy', 'Clover', 'Pixel', 'Tumble', 'Rascal', 'Twig', 'Ripple', 'Puddle', 'Gizmo', 'Marble', 'Cricket', 'Nugget',
               'Sparky', 'Willow', 'Domino', 'Peanut', 'Jellybean', 'Moss', 'Echo', 'Kernel', 'Sprinkle', 'Button', 'Hopper',
               'Truffle', 'Basil', 'Cosmo', 'Flicker', 'Wiggles', 'Toffee', 'Saffron', 'Dewdrop', 'Sprocket', 'Ember', 'Fern',
               'Tango', 'Quill', 'Bramble', 'Pudding', 'Zephyr', 'Lumen', 'Glimmer', 'Sesame', 'Tadpole', 'Chickpea', 'Mango']


# Nicknames that must never appear: slurs, crude or unkind words, names of peoples or identities, brands,
# celebrities and scare memes. Generated names are checked against this list and a few crude substrings.
BAD_NICKS = {'Hate', 'Kuru', 'Puke', 'Sappy', 'Assy', 'Paki', 'Gono', 'Cloaci', 'Pima', 'Roma', 'Hapa', 'Gomi', 'Daeji', 'Snickers', 'Momo',
             'Bono', 'Papi', 'Nitty', 'Hahhy', 'Kike', 'Coon', 'Gook', 'Jap', 'Spic', 'Wop', 'Homo', 'Dumbo', 'Fatty',
             'Pooh', 'Poopy', 'Sexy', 'Titty', 'Slutty', 'Nazi', 'Kafir', 'Gypsy', 'Eskimo', 'Injun', 'Squaw', 'Mami',
             'Baka', 'Suka', 'Puta', 'Pute', 'Kuso', 'Mierda', 'Haram', 'Isis', 'Kkk'}
BAD_PART = re.compile(r'ass|fag|nig|cum|tit|sex|shit|fuc|dick|cock|piss|slut|whor|rape|nazi|hate|kill|dead|die\b', re.I)


def bad_nick(n):
    return bool(n) and (n in BAD_NICKS or bool(BAD_PART.search(n)))


def dedupe_nicknames(taxa, slides):
    """Give every real microbe a unique nickname across all slides; the most abundant keeps the shared name.
    Renames are saved to tools/nick_renames.json so build_mag_js.py can update the agent-written chat text."""
    cat = open(os.path.join(ROOT, 'js', 'data.js')).read()
    cat_nick = dict(re.findall(r"\n\s*(\w+):\s*\{[^{}]*?nickname:\s*'([^']+)'", cat))
    total, first = collections.Counter(), {}
    order = list(DATASETS)  # earlier datasets keep their names when a new dataset is added
    for sl in slides:
        tot = sum(sl['mix'].values())
        for m, v in sl['mix'].items():
            total[m] += v / tot
            first[m] = min(first.get(m, 99), order.index(sl.get('dataset', order[0])))
    # spare names: the hand-picked list, then generated two-syllable names (Boki, Lumo, ...)
    syl = ['Bo', 'Ki', 'Lu', 'Mi', 'No', 'Pa', 'Ri', 'Su', 'Te', 'Vi', 'Za', 'Fe', 'Go', 'Ha', 'Ju', 'Ko', 'Ma', 'Pi', 'Ro', 'Ta']
    gen = [a + b.lower() for a in syl for b in syl if a != b]
    gen.sort(key=lambda n: zlib.crc32(n.encode()))
    # more names, appended after the original pool so earlier picks stay put: consonant-vowel syllable pairs
    cv = [c + v for c in 'bdfghjklmnprstvwz' for v in 'aeiou']
    more = [(a + b).capitalize() for a in cv for b in cv if a != b]
    more = [n for n in more if n not in set(gen)]
    more.sort(key=lambda n: zlib.crc32(n.encode()))
    gen += more
    seen, renames, spare = set(), {}, iter(n for n in SPARE_NICKS + gen if not bad_nick(n))
    taken = {e.get('nickname') or cat_nick.get(e.get('like'), '') for e in taxa.values()}
    # renames are sticky: a microbe keeps the name it was given before, unless that name is now blocked or taken
    f = os.path.join(ROOT, 'tools', 'nick_renames.json')
    prev = json.load(open(f)) if os.path.exists(f) else {}
    taken |= {v['new'] for v in prev.values()}
    for m in sorted(taxa, key=lambda x: (first.get(x, 0), -total[x])):
        e = taxa[m]; nick = e.get('nickname') or cat_nick.get(e.get('like'), '')
        p = prev.get(m)
        keep = p and p['old'] == nick and not bad_nick(p['new']) and p['new'] not in seen and p['new'] != nick
        if nick and (keep or nick in seen or bad_nick(nick)):  # kept from before (chat text uses it), duplicate, or blocked
            if keep:
                new = p['new']
            else:
                new = next(n for n in spare if n not in taken)
            taken.add(new); renames[m] = {'old': nick, 'new': new}; nick = new
            e['nickname'] = new
            if e.get('hello'):
                e['hello'] = re.sub(r'\b' + re.escape(renames[m]['old']) + r'\b', new, e['hello'])
        seen.add(nick)
    json.dump(renames, open(os.path.join(ROOT, 'tools', 'nick_renames.json'), 'w'), indent=1, sort_keys=True)
    print(f'nicknames: {len(renames)} renamed to keep them unique', file=sys.stderr)


def use_chat_text(taxa):
    """Replace catalogue/template hello, traits and facts with the microbe's own agent-written Intermediate text
    (tools/chat/<mag>.json), so fallback text never repeats generic genus claims this genome doesn't support."""
    renames = json.load(open(os.path.join(ROOT, 'tools', 'nick_renames.json')))
    n = 0
    for m, e in taxa.items():
        f = os.path.join(ROOT, 'tools', 'chat', m + '.json')
        if not os.path.exists(f):
            continue
        B = json.load(open(f))['bands']['g58']
        fix = (lambda x: re.sub(r'\b' + re.escape(renames[m]['old']) + r'\b', renames[m]['new'], x)) if m in renames else (lambda x: x)
        e['hello'] = fix(B['hello'])
        e['traits'] = [fix(c) for c in B['chips']]
        e['facts'] = [fix(x) for x in B['facts']]
        e['ownText'] = True
        n += 1
    print(f'own text for {n} of {len(taxa)} microbes', file=sys.stderr)


EXCLUDE = {m for m in json.load(open(os.path.join(ROOT, 'tools', 'exclude_mags.json'))) if not m.startswith('_')}
VIRAL_MAX = 0.5  # a bin with half or more of its DNA on contigs geNomad calls viral is a virus, not a cell


EUK_MAX = 0.5  # a bin with half or more of its DNA on contigs Tiara calls eukaryotic is an alga or protist, not a prokaryote


def euk_bins(name):
    """MAG ids whose Tiara eukaryote fraction is >= EUK_MAX (tools/euk_frac.py output)."""
    p = os.path.join(ddir(name), 'mag_euk.tsv')
    if not os.path.exists(p):
        print(f'  ! no {p}: eukaryote bins not screened'); return set()
    pre = DATASETS[name].get('id_prefix', '')
    out = set()
    for r in csv.DictReader(open(p), delimiter='\t'):
        if float(r['euk_frac']) >= EUK_MAX:
            b = r['bin']; out |= {pre + b, pre + 'dastool-' + b}
    return out


def viral_bins(name):
    """MAG ids (with the dataset prefix) whose geNomad viral fraction is >= VIRAL_MAX (tools/viral_frac.py output)."""
    p = os.path.join(ddir(name), 'mag_viral.tsv')
    if not os.path.exists(p):
        print(f'  ! no {p}: viral bins not screened'); return set()
    pre = DATASETS[name].get('id_prefix', '')
    out = set()
    for r in csv.DictReader(open(p), delimiter='\t'):
        if float(r['viral_frac']) >= VIRAL_MAX:
            b = r['bin']; out |= {pre + b, pre + 'dastool-' + b}
    return out


def build_dataset(name, slides, used, dry):
    C = DATASETS[name]; D = ddir(name); k = C['k']
    nf = os.path.join(ROOT, 'tools', f'slide_names_{name}.json')
    names = json.load(open(nf)) if os.path.exists(nf) else {}
    samples, mags, X, info, meta = load(name)
    vir = viral_bins(name) & set(mags)
    if vir: print(f'  {name}: {len(vir)} viral bins left off the slides')
    EXCLUDE.update(vir)
    euk = (euk_bins(name) & set(mags)) - vir
    if euk: print(f'  {name}: {len(euk)} eukaryote bins left off the slides')
    EXCLUDE.update(euk)
    sites = site_table(D)
    keep = keep_samples(name, samples, X, meta)
    S = [samples[i] for i in keep]
    R = X[keep] / X[keep].sum(1, keepdims=True)
    lab = fcluster(linkage(np.sqrt(R), 'ward'), k, 'maxclust')
    clusters = [c for c in sorted(set(lab), key=lambda c: -(lab == c).sum()) if (lab == c).sum() >= MIN_CLUSTER]
    members = []
    for n, c in enumerate(clusters):
        idx = np.where(lab == c)[0]
        prof = R[idx].mean(0)
        prof[[j for j, m in enumerate(mags) if m in EXCLUDE]] = 0  # contaminants and viruses are not drawn
        prof = prof / prof.sum()
        order = np.argsort(-prof)
        n95 = int(np.searchsorted(np.cumsum(prof[order]), TOP) + 1)
        top = order[:n95]
        mix = {mags[j]: round(float(prof[j] / prof[top].sum()), 6) for j in top}
        for j in top:
            used.setdefault(mags[j], len(used))
        hab, proj = {}, {}
        for i in idx:
            m = meta.get(S[i], {})
            hab[m.get('habitat', '?')] = hab.get(m.get('habitat', '?'), 0) + 1
            proj[m.get('project', '?')] = proj.get(m.get('project', '?'), 0) + 1
        letter = 'ABCDEFGHIJ'[n]
        nm = names.get(letter, {})
        sid = f"{C['slide_prefix']}-{letter.lower()}"
        ci = len(slides)
        slides.append(dict(id=sid, dataset=name, name=nm.get('name', f'{name.title()} group {letter}'), tag='REAL', habitat=max(hab, key=hab.get),
                           where=nm.get('where', f'{len(idx)} water samples with a similar mix of microbes'),
                           blurb=nm.get('blurb', ''), color=SLIDE_COLORS[ci % len(SLIDE_COLORS)], seed=101 + ci,
                           nSamples=int(len(idx)), habitats=hab, projects=proj,
                           sites=slide_sites([S[i] for i in idx], sites), mix=mix))
        members.append((sid, [S[i] for i in idx]))
        if dry:
            sc = collections.Counter(site_label(sites[S[i]]) if S[i] in sites else '(no metadata)' for i in idx)
            print(f'\n{sid} ({letter}): {len(idx)} samples, {n95} microbes; habitats {hab}\n  sites: ' +
                  ', '.join(f'{a} ×{b}' for a, b in sc.most_common(12)) +
                  '\n  top: ' + ', '.join(f"{taxon(info, mags[j], 'g')} {prof[j]:.1%}" for j in order[:8]))
    if not dry:
        with open(os.path.join(D, 'slide_members.tsv'), 'w') as o:  # local only: which samples made each slide
            o.write('slide\tsample\n')
            for sid, ss in members:
                for x in ss:
                    o.write(f'{sid}\t{x}\n')
    return info


def main():
    dry = '--dry-run' in sys.argv
    slides, used, info = [], {}, {}
    for name in available():
        if DATASETS[name].get('k'):
            info.update(build_dataset(name, slides, used, dry))
        else:
            print(f'{name}: no k in datasets.json yet, skipped (run cluster_samples.py --dataset {name})', file=sys.stderr)
    if dry:
        return
    G = load_genes()
    taxa = {m: microbe(m, info, i, len(used), G) for m, i in used.items()}
    dedupe_nicknames(taxa, slides)
    use_chat_text(taxa)
    import pigments
    print('pigment colours:', dict(pigments.apply(taxa)))  # cells drawn in the colour their card says
    with open(os.path.join(ROOT, 'js', 'data-real.js'), 'w') as o:
        o.write('// GENERATED by tools/build_slides.py from per-MAG depths (see docs/PIPELINE.md). Do not edit by hand.\n')
        o.write(f'// {len(slides)} slides = clusters of water samples (Ward on Hellinger abundance, k per dataset);\n')
        o.write(f'// each slide is the cluster mean profile cut to the top {TOP:.0%} of relative abundance.\n')
        o.write('window.MM_REAL = ' + json.dumps({'taxa': taxa, 'samples': slides}, indent=1) + ';\n')
    for name in {s['dataset'] for s in slides}:
        with open(os.path.join(ddir(name), 'slides.tsv'), 'w') as o:
            o.write('slide\tmag\trel_abundance\tnickname\tname\tphylum\tlike\n')
            for s in slides:
                if s['dataset'] != name:
                    continue
                for m, v in s['mix'].items():
                    t = taxa[m]
                    o.write(f"{s['id']}\t{m}\t{v}\t{t.get('nickname', '(catalogue)')}\t{t['name']}\t{t['group']}\t{t.get('like', '')}\n")
    for s in slides:
        print(s['id'], s['nSamples'], 'samples', len(s['mix']), 'MAGs', s['habitats'])


if __name__ == '__main__':
    main()
