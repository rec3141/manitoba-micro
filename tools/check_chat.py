#!/usr/bin/env python3
"""Validate tools/chat/<mag>.json files written by the dossier agents. Exit 1 on problems."""
import sys, json, re
BANDS = {'k4': (25, 20, (3, 3)), 'g58': (35, 24, (3, 4)), 'g912': (30, 22, (4, 4))}
KEYS = ['identity', 'body_and_movement', 'energy_and_food', 'nutrient_cycles', 'neighbours_and_food_web', 'defence_and_viruses',
        'special_genes', 'manitoba_story', 'relatives_and_evolution', 'people_and_water_quality', 'unknowns']
BANNED = re.compile(r'pieced together|lake-water DNA|µm long|micrometres? long', re.I)
JARGON = re.compile(r'\b\d+(\.\d+)? ?Mb\b|% (complete|GC)|\bGC\b|type-I|\bSox\b|C-P lyase|\bmodule\b|cluster|CAZy|\bGH\d+|\bKEGG|antiSMASH|\bMAG\b')
bad = 0
for f in sys.argv[1:]:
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
