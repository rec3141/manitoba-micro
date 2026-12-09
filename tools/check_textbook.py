#!/usr/bin/env python3
"""Reading-level and structure check for textbook chapters (textbook/SPEC.md).

    python3 tools/check_textbook.py textbook/src/intermediate/03-shapes-and-movement.md [...]

The level comes from the path (basic/intermediate/advanced/professional). Prose is checked with the graded vocabulary
(docs/vocab, same rules as tools/check_chat.py --vocab: ALLOW lists, microbe nicknames are names, no enzyme names
below Advanced) and for sentence length. Not checked: front matter, code, link targets, curriculum boxes (they quote
the curriculum), "Learn more"/"References" lists and glossary.md. Professional gets structure checks only.
Output: one line per problem, file:line  words  "sentence start". Exit 1 if anything was flagged.
"""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..')
sys.path.insert(0, os.path.join(ROOT, 'docs', 'vocab', 'scripts'))
sys.path.insert(0, HERE)
from vocab_lookup import Lookup, flag  # noqa: E402
import build_textbook as BT  # noqa: E402  (game ids, glossary parser, structure checks)

LEVEL_BAND = {'basic': 'k4', 'intermediate': 'g58', 'advanced': 'g912'}
VB = {'k4': 'basic', 'g58': 'intermediate', 'g912': 'advanced'}
MAX_WORDS = {'basic': 10, 'intermediate': 15, 'advanced': 20}  # words per sentence (SPEC / chat_brief.md)
CHAPTER_WORDS = {'basic': (250, 500), 'intermediate': (700, 1200), 'advanced': (1500, 2500), 'professional': (2500, 4000)}
# same lists as tools/check_chat.py: curriculum science words a level may use (defined at first use)
ALLOW = {'k4': {'microbe', 'microbes'},
         'g58': {'microbe', 'microbes', 'gene', 'genes', 'genome', 'genomes', 'enzyme', 'enzymes', 'bacterium', 'bacteria',
                 'nitrate', 'nitrates', 'flagellum', 'flagella', 'cyanobacteria', 'cyanobacterium', 'algae', 'alga', 'archaea',
                 'archaeon', 'photosynthesis', 'protein', 'proteins', 'molecule', 'molecules', 'nutrient', 'nutrients', 'dna', 'DNA',
                 'phylum', 'phyla', 'genus', 'genera', 'species', 'domain', 'domains', 'kingdom', 'kingdoms', 'taxonomy'},  # Gr 6 classification
         'g912': set()}
LISTY = re.compile(r'^#{1,6}\s+(learn more|references|further reading|sources)\b', re.I)


def names():
    """Nicknames and genus names are names, not vocabulary."""
    s = set()
    t = open(os.path.join(ROOT, 'js', 'data-real.js'), encoding='utf-8').read()
    d = json.loads(t[t.index('{'):t.rstrip().rstrip(';').rindex('}') + 1])
    for v in d['taxa'].values():
        for k in ('nickname', 'name'):
            s.update(w.lower() for w in re.findall(r"[A-Za-z][\w'-]*", v.get(k) or ''))
    s.update(n.lower() for n in BT.TAXA.values())
    # place names, the game's own name, and slide names are names too
    s.update({'hudson', 'bay', 'manitoba', 'winnipeg', 'churchill', 'arctic', 'nunavut', 'greenland', 'ellesmere',
              'canada', 'canadian', 'chesterfield', 'inlet', 'micro', 'red', 'assiniboine', 'nelson', 'saskatchewan',
              'winnipegosis', 'manitoban', 'manitobans'})
    for sm in d.get('samples', []):
        s.update(w.lower() for w in re.findall(r"[A-Za-z][\w'-]*", sm.get('name') or ''))
    try:
        for v in json.load(open(os.path.join(HERE, 'nick_renames.json'))).values():
            s.add(str(v.get('old', '')).lower())
    except Exception:
        pass
    return s


def prose_lines(text):
    """Yield (line_no, kind, text) for checkable prose. kind: 'p' paragraph line, 'li' list item start, 'h' heading,
    'blank'. Curriculum boxes, code, HTML blocks and link lists are dropped."""
    lines = text.split('\n')
    i = 0
    if lines and lines[0].strip() == '---':
        i = 1
        while i < len(lines) and lines[i].strip() != '---':
            i += 1
        i += 1
    skip_box = in_code = in_list_sec = False
    for n in range(i, len(lines)):
        raw = lines[n]
        s = raw.strip()
        if s.startswith('```') or s.startswith('~~~'):
            in_code = not in_code
            yield n + 1, 'blank', ''
            continue
        if in_code:
            continue
        if re.match(r'^#{1,6}\s', s):
            in_list_sec = bool(LISTY.match(s))
            skip_box = False
            yield n + 1, 'h', re.sub(r'^#+\s*|\s*\{[^}]*\}$', '', s)
            continue
        m = re.match(r'^!!!\s+([\w-]+)(?:\s+"(.*)")?', s)
        if m:
            skip_box = m.group(1) == 'curriculum'
            yield n + 1, 'blank', ''
            if not skip_box and m.group(2):
                yield n + 1, 'h', m.group(2)
            continue
        if skip_box:
            if s and not raw.startswith((' ', '\t')):
                skip_box = False
            else:
                continue
        if in_list_sec or not s or s.startswith(('<', '|', '[^')) or re.match(r'^!\[', s) or re.match(r'^\*\[', s):
            yield n + 1, 'blank', ''
            continue
        lm = re.match(r'^(?:[-*+]|\d+[.)])\s+(.*)', s)
        if lm:
            yield n + 1, 'li', lm.group(1)
        else:
            yield n + 1, 'p', s


def clean(t, terms):
    """Markdown → plain words; [[term:x]] words are remembered in `terms`."""
    def rep(m):
        kind, ident, label = m.group(1), m.group(2).strip(), m.group(3)
        if kind == 'mag':
            return label or BT.TAXA.get(ident, 'Name')
        if kind == 'slide':
            return label or BT.SLIDE_NAME.get(ident, 'Slide')
        terms.update(w.lower() for w in re.findall(r"[A-Za-z][\w'-]*", label or ident))
        return label or ident
    t = re.sub(r'\[\[(mag|slide|term):([^\]|]+)(?:\|([^\]]+))?\]\]', rep, t)
    t = re.sub(r'!\[[^\]]*\]\([^)]*\)', '', t)
    t = re.sub(r'(?<![*\w])\*([^*\n]+)\*(?!\*)', lambda m: ' '.join(w[:1].upper() + w[1:] for w in m.group(1).split()), t)  # *Latin names* are names
    t = re.sub(r'\[([^\]]+)\]\([^)]*\)', r'\1', t)
    t = re.sub(r'\[\^[^\]]+\]', '', t)
    t = re.sub(r'`[^`]*`', ' ', t)
    t = re.sub(r'<[^>]+>|\{:?[^}]*\}', '', t)
    t = re.sub(r'https?://\S+', '', t)
    return re.sub(r'[*_]{1,3}', '', t)


SENT_END = re.compile(r'(?<=[.!?])["”)\']*\s+(?=[A-Z0-9"“(])')


def sentences(chunks):
    """chunks: [(line, text)] of one paragraph → [(line, sentence)]."""
    text, starts = '', []
    for ln, t in chunks:
        starts.append((len(text), ln))
        text += t + ' '
    out, pos = [], 0
    for part in SENT_END.split(text):
        idx = text.find(part, pos)
        ln = max((l for off, l in starts if off <= idx), default=chunks[0][0])
        pos = idx + len(part)
        if part.strip():
            out.append((ln, part.strip()))
    return out


def check_file(path, LK, NAMES):
    rel = os.path.relpath(path)
    level = next((lv for lv in BT.LEVELS if f'/{lv}/' in '/' + os.path.abspath(path).replace(os.sep, '/')), None)
    if not level:
        return [f'{rel}: cannot tell the level from the path'], 0
    if os.path.basename(path) == 'glossary.md':
        return [], 0
    text = open(path, encoding='utf-8').read()
    probs = []
    # structure (same checks as the build): boxes, sections, ids, glossary terms
    BT.WARN.clear()
    fm, body, off = BT.front_matter(text)
    chapter = re.match(r'\d+-', os.path.basename(path)) and not os.path.basename(path).startswith('00')
    BT.boxes_check(body, rel, level, bool(chapter))
    gl = BT.load_glossary(level)
    if not gl:
        BT.warn(rel, f'no {level}/glossary.md yet, so [[term:...]] links are not checked')
    BT.resolve_links(body, level, gl, (rel, off))
    if chapter and not fm.get('title'):
        BT.warn(rel, 'front matter has no title')
    if level == 'professional':
        refs = set(re.findall(r'\[\^([^\]]+)\](?!:)', body))
        defs = set(re.findall(r'^\[\^([^\]]+)\]:', body, re.M))
        for k in sorted(refs - defs):
            BT.warn(rel, f'footnote [^{k}] has no definition')
        for k in sorted(defs - refs):
            BT.warn(rel, f'footnote [^{k}] is defined but never cited')
    probs += BT.WARN
    words = 0
    band = LEVEL_BAND.get(level)
    # gather paragraphs
    paras, cur = [], []
    for ln, kind, t in prose_lines(text):
        if kind in ('blank', 'h', 'li') and cur:
            paras.append(cur); cur = []
        if kind == 'h':
            paras.append([(ln, t, True)])
        elif kind in ('p', 'li'):
            cur.append((ln, t, False))
    if cur:
        paras.append(cur)
    for para in paras:
        terms = set()
        chunks = [(ln, clean(t, terms)) for ln, t, _ in para]
        heading = para[0][2]
        for ln, s in (chunks if heading else sentences(chunks)):
            toks = re.findall(r"[A-Za-z0-9][\w'’.,-]*", s)
            if not heading:
                words += len(toks)
            if not band:
                continue
            start = s[:50] + ('…' if len(s) > 50 else '')
            if not heading and len(toks) > MAX_WORDS[level]:
                probs.append(f'{rel}:{ln}  {len(toks)} words (max {MAX_WORDS[level]})  "{start}"')
            hits = [(w, g) for w, g in flag(s, VB[band], LK)
                    if w.lower() not in ALLOW[band] and w.lower() not in NAMES]
            enz = [w for w, g in flag(s, 'advanced', LK) if re.search(r'ases?$', w.lower()) and w.lower() not in NAMES]
            if enz and band != 'g912':
                probs.append(f'{rel}:{ln}  enzyme name, describe its job instead: {", ".join(enz[:3])}  "{start}"')
            fmt = lambda hs: ', '.join(f'{w} ({g if g is not None else "?"})' for w, g in hs[:5])
            if band == 'k4' and hits:
                probs.append(f'{rel}:{ln}  above grade 4: {fmt(hits)}  "{start}"')
            elif band == 'g58':
                hard = [(w, g) for w, g in hits if (g is None or g >= 13) and w.lower() not in terms]
                if hard:
                    probs.append(f'{rel}:{ln}  post-secondary/ungraded: {fmt(hard)}  "{start}"')
                elif len(hits) > 1:
                    probs.append(f'{rel}:{ln}  >1 word above grade 8: {fmt(hits)}  "{start}"')
            elif band == 'g912':
                hard = [(w, g) for w, g in hits if g is None or g >= 13]
                if len(hard) > 1:
                    probs.append(f'{rel}:{ln}  >1 post-secondary/ungraded word: {fmt(hard)}  "{start}"')
    if chapter:
        lo, hi = CHAPTER_WORDS[level]
        if not lo * 0.9 <= words <= hi * 1.1:
            probs.append(f'{rel}: {words} words of prose (aim for {lo}–{hi})')
    return probs, words


def main():
    files = [a for a in sys.argv[1:] if not a.startswith('-')]
    if not files:
        sys.exit(__doc__)
    LK, NAMES = Lookup(), names()
    total = 0
    for f in files:
        probs, words = check_file(f, LK, NAMES)
        for p in probs:
            print(p)
        total += len(probs)
        print(f'{os.path.relpath(f)}: {"OK" if not probs else f"{len(probs)} to fix"} ({words} words)')
    sys.exit(1 if total else 0)


if __name__ == '__main__':
    main()
