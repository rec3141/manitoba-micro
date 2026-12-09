#!/usr/bin/env python3
"""Colour each microbe by its pigment, so a cell that says "I am yellow" is drawn yellow.

The colour a microbe claims comes from its chat card (tools/chat/<mag>.json): phrases like "I am orange",
"my yellow pigment", "an orange pigment". Cyanobacteria are always blue-green (chlorophyll + phycocyanin).
Microbes with no pigment keep the hue build_slides.py gave them.

build_slides.py calls apply(taxa) before writing js/data-real.js. Run directly to patch the current
js/data-real.js in place:  python3 tools/pigments.py
"""
import colorsys, glob, json, math, os, re, zlib, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)

HUE = {'yellow': 52, 'golden': 44, 'orange': 30, 'rusty': 18, 'brown': 25, 'red': 4, 'pink': 335,
       'purple': 280, 'violet': 270, 'green': 115, 'blue-green': 172}
C = r'(yellow|golden|orange|rusty|brown|red|pink|purple|violet|green|blue-green)'
PATS = [re.compile(p, re.I) for p in (
    r"\bI(?:'m| am)(?: a)?(?: bright| pale| deep| rosy| golden)? " + C + r"\b",
    r"\bmakes? me " + C + r"\b",
    r"\bmy " + C + r" (?:pigment|colou?r|cells?)\b",
    r"\b(?:I|me) (?:look|turn|glow)s? " + C + r"\b",
    r"\b" + C + r" pigments?\b")]


# cards whose colour words are not about their own pigment (checked by hand)
NOT_PIGMENTED = {
    'sea-binette_035',  # Janny
    'sea-dastool-vamb_4333',  # Tudi
    'sea-binette_412',  # Kusa
    'sea-binette_199',  # Vobo
}


def claims(mag):
    f = os.path.join(HERE, 'chat', mag + '.json')
    if not os.path.exists(f):
        return {}
    t = json.dumps(json.load(open(f)), ensure_ascii=False)
    cs = collections.Counter()
    for p in PATS:
        for m in p.finditer(t):
            cs[m.group(1).lower()] += 1
    return cs


def pigment_hue(cs):
    """Weighted circular mean of the claimed hues; if they disagree widely, the most-claimed one."""
    if not cs:
        return None
    x = sum(n * math.cos(math.radians(HUE[c])) for c, n in cs.items())
    y = sum(n * math.sin(math.radians(HUE[c])) for c, n in cs.items())
    spread = max(abs((HUE[a] - HUE[b] + 180) % 360 - 180) for a in cs for b in cs)
    if spread > 90:
        return HUE[max(cs, key=cs.get)]
    return math.degrees(math.atan2(y, x)) % 360


def tint(hue, mag):
    """A colour of this hue, with a small per-microbe jitter so neighbours of one colour stay distinguishable."""
    j = zlib.crc32(mag.encode())
    h = ((hue + (j % 13) - 6) % 360) / 360
    l = 0.58 + ((j >> 4) % 9) * 0.015
    s = 0.78 + ((j >> 8) % 5) * 0.04
    r, g, b = colorsys.hls_to_rgb(h, l, min(s, 0.95))
    return '#%02x%02x%02x' % (int(r * 255), int(g * 255), int(b * 255))


def apply(taxa):
    n = collections.Counter()
    for tid, t in taxa.items():
        mag = t.get('mag') or tid
        if str(t.get('group', '')).startswith('Cyanobacteri'):
            t['color'] = tint(HUE['blue-green'], mag); t['pigment'] = 'blue-green'; n['blue-green (cyanobacteria)'] += 1
            continue
        cs = {} if mag in NOT_PIGMENTED else claims(mag)
        h = pigment_hue(cs)
        if h is None:
            t.pop('pigment', None)
            continue
        t['color'] = tint(h, mag)
        t['pigment'] = max(cs, key=cs.get)
        n[t['pigment']] += 1
    return n


if __name__ == '__main__':
    p = os.path.join(ROOT, 'js', 'data-real.js')
    txt = open(p).read()
    head = txt[:txt.index('window.MM_REAL')]
    d = json.loads(txt[txt.index('{'):txt.rstrip().rstrip(';').rindex('}') + 1])
    n = apply(d['taxa'])
    with open(p, 'w') as o:
        o.write(head + 'window.MM_REAL = ' + json.dumps(d, indent=1) + ';\n')
    print('pigment colours:', dict(n), 'of', len(d['taxa']), 'microbes')
