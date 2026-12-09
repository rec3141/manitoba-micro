#!/usr/bin/env python3
"""Validate tools/chat/<mag>.json files written by the dossier agents. Exit 1 on problems."""
import sys, json, re, os
BANDS = {'k4': (25, 20, (3, 3)), 'g58': (35, 24, (3, 4)), 'g912': (30, 22, (4, 4))}
KEYS = ['identity', 'body_and_movement', 'energy_and_food', 'nutrient_cycles', 'neighbours_and_food_web', 'defence_and_viruses',
        'special_genes', 'manitoba_story', 'relatives_and_evolution', 'people_and_water_quality', 'unknowns']
BANNED = re.compile(r'pieced together|lake-water DNA|µm long|micrometres? long', re.I)
JARGON = re.compile(r'\b\d+(\.\d+)? ?Mb\b|% (complete|GC)|\bGC\b|type-I|\bSox\b|C-P lyase|\bmodule\b|cluster|CAZy|\bGH\d+|\bKEGG|antiSMASH|\bMAG\b')
# --vocab: grade-level word checks from the graded vocabulary (docs/vocab, rec3141/science-vocab-by-grade)
VOCAB = '--vocab' in sys.argv
if VOCAB:
    import os
    sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'docs', 'vocab', 'scripts'))
    from vocab_lookup import Lookup, flag  # noqa: E402
    LK = Lookup()
VB = {'k4': 'basic', 'g58': 'intermediate', 'g912': 'advanced'}
# curriculum science words a level may use (defined at first use) even though tests grade them higher
ALLOW = {'k4': {'microbe', 'microbes'},
         'g58': {'microbe', 'microbes', 'gene', 'genes', 'genome', 'genomes', 'enzyme', 'enzymes', 'bacterium', 'bacteria',
                 'nitrate', 'nitrates', 'flagellum', 'flagella', 'cyanobacteria', 'cyanobacterium', 'algae', 'alga', 'archaea',
                 'archaeon', 'photosynthesis', 'protein', 'proteins', 'molecule', 'molecules', 'nutrient', 'nutrients', 'dna', 'DNA'},
         'g912': set()}
SENT = re.compile(r'(?<=[.!?])\s+')


def vocab_problems(b, texts, names=()):
    out = []
    skip = {n.lower() for n in names if n}
    for t in texts:
        for sent in SENT.split(t):
            enz = [w for w, g in flag(sent, 'advanced', LK) if re.search(r'ases?$', w.lower()) and w.lower() not in skip]
            if enz and b != 'g912':  # Advanced may use one defined technical term per sentence
                out.append(f"{b} enzyme name (describe the job instead): {', '.join(enz[:3])}  in: {sent[:70]}")
            hits = [(w, g) for w, g in flag(sent, VB[b], LK) if w.lower() not in ALLOW[b] and w.lower() not in skip]  # its own nickname is a name, not a word
            if b == 'k4' and hits:
                out.append(f"k4 words above grade 4: {', '.join(w for w, _ in hits[:5])}  in: {sent[:70]}")
            elif b == 'g58':
                hard = [w for w, g in hits if g is None or g >= 13]
                if hard:
                    out.append(f"g58 post-secondary/ungraded words: {', '.join(hard[:5])}  in: {sent[:70]}")
                elif len(hits) > 1:
                    out.append(f"g58 more than one word above grade 8 in a sentence: {', '.join(w for w, _ in hits[:5])}  in: {sent[:70]}")
            elif b == 'g912':
                hard = [w for w, g in hits if g is None or g >= 13]
                if len(hard) > 1:
                    out.append(f"g912 more than one post-secondary/ungraded word in a sentence: {', '.join(hard[:5])}  in: {sent[:70]}")
    return out


RENAMES = {}
try:
    RENAMES = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'nick_renames.json')))
except Exception:
    pass


def nick(mag):
    old = [RENAMES[mag]['old']] if mag in RENAMES else []  # build_mag_js swaps the old name for the new one
    try:
        return [json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'data', 'dossiers', mag + '.json'))).get('nickname', '')] + old
    except Exception:
        return old


bad = 0
for f in [a for a in sys.argv[1:] if not a.startswith('--')]:
    p = []
    try:
        d = json.load(open(f))
    except Exception as e:
        print(f, 'INVALID JSON', e); bad += 1; continue
    if d.get('mag') not in f: p.append('mag id does not match file name')
    if not (60 <= len(d.get('persona', '').split()) <= 180): p.append('persona should be 80–150 words')
    for b, (hw, cw, (fmin, fmax)) in BANDS.items():
        B = d.get('bands', {}).get(b, {})
        if len(B.get('hello', '').split()) > hw + 5 or not B.get('hello'): p.append(f'{b}.hello length')
        ch = B.get('chips', [])
        if not 4 <= len(ch) <= (5 if b == 'g912' else 6): p.append(f'{b}: 4–{5 if b == "g912" else 6} chips')
        if b == 'g912':
            p += [f'g912 fact too long ({len(x.split())} words)' for x in B.get('facts', []) if len(x.split()) > 34]
            if JARGON.search(B.get('hello', '')): p.append('g912.hello too technical: ' + JARGON.search(B['hello']).group(0))
            if B.get('hello', '').count(',') > 3: p.append('g912.hello reads like a list')
        p += [f'{b} chip too long: {c}' for c in ch if len(c) > cw + 4]
        if not fmin <= len(B.get('facts', [])) <= fmax: p.append(f'{b}: {fmin}–{fmax} facts')
        if len(d.get('questions', {}).get(b, [])) != 3: p.append(f'questions.{b}: need 3')
        if VOCAB:
            p += vocab_problems(b, [B.get('hello', '')] + B.get('chips', []) + B.get('facts', []) + d.get('questions', {}).get(b, []), nick(d.get('mag', '')))
    K = d.get('knowledge', {})
    p += [f'knowledge.{k} missing' for k in KEYS if not K.get(k)]
    untagged = [k for k in KEYS if K.get(k) and not re.search(r'\((genome|relatives|guess)\)', K[k])]
    if untagged: p.append('knowledge without (genome)/(relatives)/(guess) tags: ' + ', '.join(untagged))
    if not 3 <= len(d.get('skills', [])) <= 5: p.append('3–5 skills')
    for s in d.get('skills', []):
        if not all(s.get(x) for x in ('name', 'when', 'how')): p.append('skill missing name/when/how')
    txt = json.dumps(d, ensure_ascii=False)
    if BANNED.search(txt): p.append('generic/banned phrase: ' + BANNED.search(txt).group(0))
    if p:
        bad += 1; print(f, 'PROBLEMS:\n  - ' + '\n  - '.join(p))
    else:
        print(f, 'OK')
sys.exit(1 if bad else 0)
