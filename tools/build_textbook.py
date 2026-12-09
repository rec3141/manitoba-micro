#!/usr/bin/env python3
"""Build the Manitoba Micro textbook (see textbook/SPEC.md).

    python3 tools/build_textbook.py              # all levels, HTML + PDF
    python3 tools/build_textbook.py basic --no-pdf

Reads textbook/src/<level>/*.md and writes textbook/index.html, textbook/<level>/index.html,
textbook/figures/ and textbook/pdf/manitoba-micro-textbook-<level>.pdf (headless Chrome, two passes so the
printed contents gets page numbers). Problems in the chapters are printed as warnings; the build always exits 0
so a partly written book still builds.
"""
import html
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.parse

import markdown

try:
    import yaml
except ImportError:  # tiny fallback: key: value and [a, b] lists
    yaml = None

ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
TB = os.path.join(ROOT, 'textbook')
SRC = os.environ.get('TEXTBOOK_SRC') or os.path.join(TB, 'src')  # TEXTBOOK_SRC: test sources elsewhere
LEVELS = {  # folder: (game band, label, readers)
    'basic': ('k4', 'Basic', 'Kindergarten to Grade 4'),
    'intermediate': ('g58', 'Intermediate', 'Grades 5 to 8'),
    'advanced': ('g912', 'Advanced', 'Grades 9 to 12'),
    'professional': ('pro', 'Professional', 'University, teachers and scientists'),
}
BOXES = {'curriculum': 'Manitoba curriculum', 'try': 'Try it in the game', 'think': 'Think about it',
         'fact': 'Did you know?', 'note': 'Note', 'caveat': 'Caveat'}
BOOK = 'Manitoba Micro'
SUBTITLE = 'Microbes in Manitoba waters'
GAME_URL = 'https://cryomics.org/manitoba-micro/'  # the game's home; every game link in the books (web and PDF) goes here

# credits, on the title page and at the end of "About this book"
AUTHORED = 'Claude Opus 5.5 (Anthropic)'
REVIEWED = 'GPT-6.2 Astra (OpenAI) and Gemini 4 Neon (Google)'
SUPERVISOR = 'Dr. R. Eric Collins'
SUPERVISOR_AFFIL = ('Associate Professor and Canada Research Chair in Northern Aquatic Microbial Ecosystem Services, '
                    'Department of Environment and Geography, University of Manitoba')
CREDITS_HTML = (f'<section class="credits" id="credits"><h2>Who made this book</h2>'
                f'<p><b>Written by</b> {AUTHORED}, working from the game\'s genome data and the Manitoba curriculum.</p>'
                f'<p><b>Reviewed by</b> {REVIEWED}, each checking the science, reading level, curriculum links and page layout.</p>'
                f'<p><b>Supervised by</b> {SUPERVISOR}, {SUPERVISOR_AFFIL}.</p></section>')
WARN = []


def warn(where, msg):
    WARN.append(f'{where}: {msg}')


# ---------------------------------------------------------------- game data
def load_game():
    t = open(os.path.join(ROOT, 'js', 'data-real.js'), encoding='utf-8').read()
    d = json.loads(t[t.index('{'):t.rstrip().rstrip(';').rindex('}') + 1])
    cat = {}
    t2 = open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf-8').read()
    for m in re.finditer(r"^\s+'?([\w-]+)'?: \{\s*\n?\s*name: (['\"])(.*?)\2, nickname: (['\"])(.*?)\4", t2, re.M):
        cat[m.group(1)] = m.group(5)
    taxa = {}
    for k, v in d['taxa'].items():
        taxa[k] = v.get('nickname') or cat.get(v.get('like', ''), '') or v.get('name') or k
    slides = [(s['id'], s['name'], set(s.get('mix', {}))) for s in d['samples']]
    return taxa, slides


TAXA, SLIDES = load_game()
SLIDE_NAME = {i: n for i, n, _ in SLIDES}


def first_slide(mag):
    for i, _, mix in SLIDES:
        if mag in mix:
            return i
    return None


# ---------------------------------------------------------------- source parsing
def front_matter(text):
    m = re.match(r'---[ \t]*\n(.*?)\n---[ \t]*\n', text, re.S)
    if not m:
        return {}, text, 0
    raw = m.group(1)
    if yaml:
        try:
            fm = yaml.safe_load(raw) or {}
        except Exception:
            fm = {}
    else:
        fm = {}
        for line in raw.splitlines():
            if ':' in line:
                k, v = line.split(':', 1)
                v = v.strip()
                fm[k.strip()] = [x.strip() for x in v.strip('[]').split(',')] if v.startswith('[') else v
    return fm, text[m.end():], raw.count('\n') + 4


def slug(s):
    s = re.sub(r'<[^>]+>', '', s).lower()
    s = re.sub(r'[^\w\s-]', '', s, flags=re.U)
    return re.sub(r'[\s_]+', '-', s).strip('-') or 'x'


def load_glossary(level):
    path = os.path.join(SRC, level, 'glossary.md')
    gl = {}
    if not os.path.exists(path):
        return gl
    _, body, _ = front_matter(open(path, encoding='utf-8').read())
    for line in body.splitlines():
        if not line.strip() or line.lstrip().startswith('#'):
            continue
        m = re.match(r'^\s*(?:[-*]\s+)?\**([^:*]+?)\**\s*:\s+(.+)$', line)
        if m:
            gl[m.group(1).strip().lower()] = (m.group(1).strip(), m.group(2).strip())
    return gl


def find_term(gl, w):
    w = w.lower().strip()
    cands = [w, w[:-1] if w.endswith('s') else w + 's', w[:-2] if w.endswith('es') else w,
             w[:-3] + 'y' if w.endswith('ies') else w, w[:-1] + 'ies' if w.endswith('y') else w]
    for c in cands:
        if c in gl:
            return c
    return None


def plain(md_text):
    """Markdown inline text to plain text (for title attributes)."""
    t = re.sub(r'\[\[(?:mag|slide|term):([^\]|]+)(?:\|([^\]]+))?\]\]', lambda m: m.group(2) or m.group(1), md_text)
    t = re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', t)
    return re.sub(r'[*_`]', '', t)


def resolve_links(text, level, gl, where):
    """[[mag:id]], [[slide:id]], [[term:word]] → inline HTML. `where` is file:line base for warnings."""
    band = LEVELS[level][0]
    lines = text.split('\n')
    out = []
    in_code = False
    for n, line in enumerate(lines):
        if line.strip().startswith('```'):
            in_code = not in_code
        if in_code:
            out.append(line)
            continue

        def rep(m, n=n):
            kind, ident, label = m.group(1), m.group(2).strip(), m.group(3)
            loc = f'{where[0]}:{where[1] + n}'
            if kind == 'mag':
                if ident not in TAXA:
                    warn(loc, f'unknown microbe id [[mag:{ident}]]')
                    return html.escape(label or ident)
                s = first_slide(ident)
                if not s:
                    warn(loc, f'microbe {ident} is on no slide; link opens the game without it')
                href = GAME_URL + '#' + (f'slide={s}&' if s else '') + f'meet={ident}&band={band}'
                text_ = label or TAXA[ident]
                return f'<a class="mag" href="{html.escape(href)}" target="_blank" rel="noopener" data-print="{html.escape(TAXA[ident])}">{html.escape(text_)}</a>'
            if kind == 'slide':
                if ident not in SLIDE_NAME:
                    warn(loc, f'unknown slide id [[slide:{ident}]]')
                    return html.escape(label or ident)
                return f'<a class="slide" href="{GAME_URL}#slide={html.escape(ident)}&amp;band={band}" target="_blank" rel="noopener">{html.escape(label or SLIDE_NAME[ident])}</a>'
            # term
            k = find_term(gl, ident)
            if not k:
                if gl:  # no glossary yet: one warning for the level instead of one per term
                    warn(loc, f'term "{ident}" is not in {level}/glossary.md')
                return html.escape(label or ident)
            return f'<a class="term" href="#g-{slug(gl[k][0])}" title="{html.escape(plain(gl[k][1]))}">{html.escape(label or ident)}</a>'
        out.append(re.sub(r'\[\[(mag|slide|term):([^\]|]+)(?:\|([^\]]+))?\]\]', rep, line))
    return '\n'.join(out)


def short_url(u):
    p = urllib.parse.urlsplit(u)
    s = p.netloc.removeprefix('www.') + urllib.parse.unquote(p.path).rstrip('/')
    if p.query:
        s += '?' + p.query
    return s


def md_instance(prefix):
    return markdown.Markdown(
        extensions=['extra', 'admonition', 'toc', 'attr_list'],
        extension_configs={'toc': {'slugify': lambda v, sep: prefix + slug(v), 'toc_depth': '2-3'}})


SVG_N = [0]


def inline_svg(path, alt):
    s = open(path, encoding='utf-8').read()
    s = re.sub(r'<\?xml.*?\?>|<!DOCTYPE.*?>|<!--.*?-->', '', s, flags=re.S).strip()
    SVG_N[0] += 1
    p = f's{SVG_N[0]}-'
    s = re.sub(r'\bid="([^"]+)"', lambda m: f'id="{p}{m.group(1)}"', s)
    s = re.sub(r'url\(#([^)]+)\)', lambda m: f'url(#{p}{m.group(1)})', s)
    s = re.sub(r'href="#([^"]+)"', lambda m: f'href="#{p}{m.group(1)}"', s)
    s = re.sub(r'<svg\b', f'<svg role="img" aria-label="{html.escape(alt)}"', s, count=1)
    return s


def figures(h, level, fname):
    def rep(m):
        tag = m.group(1)
        src = re.search(r'src="([^"]+)"', tag).group(1)
        alt = html.unescape((re.search(r'alt="([^"]*)"', tag) or [None, ''])[1])
        title = re.search(r'title="([^"]*)"', tag)
        cap = html.unescape(title.group(1)) if title else alt
        if re.match(r'https?:', src):
            warn(fname, f'remote image {src} (use a local figure)')
            return m.group(0)
        name = os.path.basename(src)
        fp = os.path.join(SRC, 'figures', name)
        if not os.path.exists(fp):
            warn(fname, f'missing figure {name} (expected textbook/src/figures/{name})')
            return f'<figure class="missing"><figcaption>{html.escape(cap)}</figcaption></figure>'
        body = inline_svg(fp, alt) if name.endswith('.svg') else f'<img src="../figures/{name}" alt="{html.escape(alt)}">'
        return f'<figure>{body}<figcaption>{html.escape(cap)}</figcaption></figure>'
    h = re.sub(r'<p>\s*(<img [^>]+>)\s*</p>', rep, h)
    return re.sub(r'(?<!<figure>)(<img [^>]*src="(?!\.\./figures/)[^"]+"[^>]*>)', rep, h)


def ext_links(h):
    """External links: new tab, ↗ marker on screen, a short URL to print where it belongs (not when the link text
    already shows the address, e.g. a DOI)."""
    def rep(m):
        url, rest, text = html.unescape(m.group(1)), m.group(2), m.group(3)
        cls = 'ext doi' if 'doi.org/' in url else 'ext'
        short = short_url(url)
        t = html.unescape(re.sub('<[^>]+>', '', text)).lower()
        tail = short.split('/', 1)[-1].lower()
        shown = '' if (tail and tail in t) or t.startswith(('http', 'doi:', 'www.')) else short
        return f'<a class="{cls}" target="_blank" rel="noopener" data-short="{html.escape(shown)}" href="{m.group(1)}"{rest}>{text}</a>'
    return re.sub(r'<a href="(https?://[^"]+)"([^>]*)>(.*?)</a>', rep, h, flags=re.S)


LISTY = re.compile(r'learn more|references|further reading|sources|web ?links', re.I)


def link_sections(h, prefix):
    """Mark "Learn more"/"References" sections (their links print with short URLs) and collect the other external
    links of the chapter into a print-only list there, so every web address is printed once, away from the prose."""
    parts = re.split(r'(?=<h2[ >])', h)
    listed, body_links = set(), []
    for i, p in enumerate(parts):
        m = re.match(r'<h2[^>]*>(.*?)</h2>', p, re.S)
        if m and LISTY.search(re.sub('<[^>]+>', '', m.group(1))):
            parts[i] = p = re.sub(r'<(ul|ol)>', r'<\1 class="linklist">', p)
            parts[i] = re.sub(r'<h2', '<h2 class="linkhead"', p, count=1)
            listed.update(re.findall(r'<a class="ext[^"]*" [^>]*href="([^"]+)"', p))
            listed.update(re.findall(r'<a href="([^"]+)" class="ext', p))
    foot = re.search(r'<div class="footnote">.*', parts[-1], re.S)
    if foot:
        listed.update(re.findall(r'href="(https?://[^"]+)"', foot.group(0)))
    for p in parts:
        if 'class="linklist"' in p:
            continue
        for m in re.finditer(r'<a class="ext[^"]*" [^>]*data-short="([^"]*)"[^>]*href="([^"]+)"[^>]*>(.*?)</a>', p, re.S):
            if m.group(2) not in listed and m.group(2) not in [b[1] for b in body_links]:
                body_links.append((m.group(3), m.group(2), m.group(1)))
    h = ''.join(parts)
    if body_links:
        items = ''.join(f'<li>{t}: <span class="url">{html.escape(html.unescape(s) or short_url(html.unescape(u)))}</span></li>' for t, u, s in body_links)
        h += f'<div class="printlinks"><p class="printlinks-title">Web pages mentioned in this chapter</p><ul>{items}</ul></div>'
    return h


def norm_doi(s):
    m = re.search(r'doi\.org/([^"\s<]+)', s)
    return html.unescape(m.group(1)).lower().rstrip('.') if m else None


def merge_refs(h, prefix, where):
    """One numbered reference list per chapter. Markdown footnotes ([^key]) hold abbreviated entries and the
    chapter's "## References" list holds the full ones; footnote ids also collide across chapters on the one-page
    book. Number the full list, point every citation at its entry with chapter-prefixed ids, give each entry
    backlinks to its citations, and drop the footnote block. A footnote with no full entry is appended to the list."""
    foot = re.search(r'<div class="footnote">.*?</ol>\s*</div>', h, re.S)
    if not foot:
        return h
    notes = {}  # key -> inner html
    for m in re.finditer(r'<li id="fn:([^"]+)">\s*(.*?)\s*</li>', foot.group(0), re.S):
        inner = re.sub(r'(&#160;)?<a class="footnote-backref"[^>]*>.*?</a>', '', m.group(2))
        notes[html.unescape(m.group(1))] = re.sub(r'^<p>(.*)</p>$', r'\1', inner.strip(), flags=re.S)
    h = h[:foot.start()] + h[foot.end():]
    sec = re.search(r'(<h2[^>]*>\s*References\s*</h2>\s*)<ul>(.*?)</ul>', h, re.S | re.I)
    entries = [m.group(1).strip() for m in re.finditer(r'<li>(.*?)</li>', sec.group(2), re.S)] if sec else []
    bydoi = {}
    for i, e in enumerate(entries):
        d = norm_doi(e)
        if d:
            bydoi.setdefault(d, i)
    num = {}
    for key, inner in notes.items():
        d = norm_doi(inner)
        if d in bydoi:
            num[key] = bydoi[d] + 1
        else:
            entries.append(inner)
            num[key] = len(entries)
            if sec:
                warn(where, f'footnote [^{key}] has no full entry in References; its short form is listed')
    back = {}

    def cite(m):
        key = html.unescape(m.group(2))
        if key not in num:
            return m.group(0)
        n = num[key]
        back.setdefault(n, [])
        cid = f'{prefix}cite-{n}-{len(back[n]) + 1}'
        back[n].append(cid)
        return f'<sup class="cite" id="{cid}"><a class="footnote-ref" href="#{prefix}ref-{n}">{n}</a></sup>'
    h = re.sub(r'<sup id="fnref(\d*):([^"]+)"><a class="footnote-ref" href="#fn:[^"]+">\d+</a></sup>', cite, h)
    items = []
    for i, e in enumerate(entries, 1):
        bl = ''.join(f'<a class="backref" href="#{c}" title="Back to citation {k} in the text">↩</a>' for k, c in enumerate(back.get(i, []), 1))
        items.append(f'<li id="{prefix}ref-{i}">{e}{" <span class=backrefs>" + bl + "</span>" if bl else ""}</li>')
    lst = f'<ol class="refs">{"".join(items)}</ol>'
    sec = re.search(r'(<h2[^>]*>\s*References\s*</h2>\s*)<ul>(.*?)</ul>', h, re.S | re.I)  # offsets moved with the citations
    if sec:
        return h[:sec.start()] + sec.group(1) + lst + h[sec.end():]
    return h + f'<h2 id="{prefix}references">References</h2>' + lst


def end_matter(h):
    """Wrap the chapter's end (questions, reading links, references) so print can keep short pieces together."""
    m = re.search(r'<h2[^>]*>\s*Check your understanding', h, re.I) or re.search(r'<h2 class="linkhead"', h)
    if not m:
        return h
    secs = []
    for p in re.split(r'(?=<h2[ >])', h[m.start():]):
        if not p.strip():
            continue
        t = re.sub('<[^>]+>', '', (re.match(r'<h2[^>]*>(.*?)</h2>', p, re.S) or [None, ''])[1]).lower()
        kind = 'check' if t.startswith('check') else 'refs' if 'reference' in t else 'links' if LISTY.search(t) else 'other'
        if kind == 'links':
            n = len(re.findall(r'<li[ >]', p.split('<div class="printlinks"')[0]))
            kind += ' links-many' if n > 3 else ''
        secs.append(f'<section class="end end-{kind}">{p}</section>')
    return h[:m.start()] + '<div class="endmatter">' + ''.join(secs) + '</div>'


def boxes_check(text, fname, level, is_chapter):
    types = re.findall(r'^\s*!!!\s+([\w-]+)', text, re.M)
    for t in types:
        if t not in BOXES or (t == 'caveat' and level != 'professional'):
            warn(fname, f'box type "{t}" is not allowed at {level}')
    if is_chapter:
        if 'curriculum' not in types:
            warn(fname, 'no curriculum box')
        if 'try' not in types:
            warn(fname, 'no "try" box')
        if not re.search(r'^##\s+Check your understanding', text, re.M | re.I):
            warn(fname, 'no "## Check your understanding" section')
        if level == 'professional':
            if not re.search(r'^##\s+References', text, re.M | re.I):
                warn(fname, 'no "## References" section')
        elif not re.search(r'^##\s+Learn more', text, re.M | re.I):
            warn(fname, 'no "## Learn more" section')




def germify(h):
    """Mark plain-text mentions of the nicknames a chapter links to as <span class="nick">, so the stylesheet can give
    every nickname (a.mag links and .nick spans) the same 🦠 prefix. Text nodes only, never tags or attributes."""
    nicks = sorted({html.unescape(m) for m in re.findall(r'<a class="mag"[^>]*data-print="([^"]+)"', h)}, key=len, reverse=True)
    if not nicks:
        return h
    pat = re.compile(r'(?<![\w])(' + '|'.join(re.escape(html.escape(n)) for n in nicks) + r')(?![\w-])')
    parts = re.split(r'(<[^>]+>)', h)
    in_mag = False                       # link text of a.mag already gets its germ from the stylesheet
    for i, part in enumerate(parts):
        if part.startswith('<a ') and 'class="mag"' in part:
            in_mag = True
        elif part == '</a>':
            in_mag = False
        elif part and not part.startswith('<') and not in_mag:
            parts[i] = pat.sub(r'<span class="nick">\1</span>', part)
    return ''.join(parts)


def render(path, level, gl, prefix, is_chapter=True):
    rel = os.path.relpath(path, ROOT)
    fm, body, off = front_matter(open(path, encoding='utf-8').read())
    boxes_check(body, rel, level, is_chapter)
    body = resolve_links(body, level, gl, (rel, off))
    md = md_instance(prefix)
    h = merge_refs(md.convert(body), prefix, rel)
    h = germify(h)
    toc = [(t['id'], t['name'], [(c['id'], c['name']) for c in t.get('children', [])]) for t in md.toc_tokens]
    title = fm.get('title')
    m = re.search(r'<h1[^>]*>(.*?)</h1>', h, re.S)
    if m:
        fm['_h1'] = html.unescape(re.sub('<[^>]+>', '', m.group(1))).strip()
        title = title or fm['_h1']
        h = h[:m.start()] + h[m.end():]
        if toc and toc[0][1] == html.unescape(re.sub('<[^>]+>', '', m.group(1))):
            toc = toc[0][2] + toc[1:]
    flat = []
    for i, n, ch in toc:  # h1 tokens hold h2 children; plain h2 at top level
        flat.append((i, n))
    h = figures(h, level, rel)
    h = ext_links(h)
    h = link_sections(h, prefix)
    if is_chapter:
        h = end_matter(h)
    h = re.sub(r'<div class="admonition (\w+)">', lambda m: f'<div class="box box-{m.group(1)}">', h)
    h = h.replace('<p class="admonition-title">', '<p class="box-title">')
    return fm, title or os.path.basename(path), h, flat


# ---------------------------------------------------------------- page assembly
def css_str(s):
    return '"' + s.replace('\\', '\\\\').replace('"', '\\"') + '"'


def level_switch(level):
    out = []
    for lv, (_, lab, _) in LEVELS.items():
        cur = ' aria-current="page"' if lv == level else ''
        out.append(f'<a href="../{lv}/"{cur}>{lab}</a>')
    return '<nav class="levels" aria-label="Book level">' + ''.join(out) + '</nav>'


def build_level(level, pdf=True):
    band, label, readers = LEVELS[level]
    d = os.path.join(SRC, level)
    files = sorted(f for f in os.listdir(d) if f.endswith('.md')) if os.path.isdir(d) else []
    gl = load_glossary(level)
    chapters, front = [], None
    for f in files:
        p = os.path.join(d, f)
        if f == 'glossary.md':
            continue
        if f.startswith('00'):
            front = render(p, level, gl, 'front-', is_chapter=False)
            continue
        m = re.match(r'(\d+)', f)
        num = int(m.group(1)) if m else len(chapters) + 1
        fm, title, h, toc = render(p, level, gl, f'c{num}-')
        try:
            num = int(fm.get('chapter', num))
        except (TypeError, ValueError):
            pass
        chapters.append((num, title, h, toc, fm))
    # the front file opens with its own title lines; they go on the cover instead of repeating after the contents
    cover_sub, cover_sub2 = SUBTITLE, ''
    if front:
        ffm, ftitle, fh, ftoc = front
        cover_sub = ffm.get('_h1') or SUBTITLE
        cover_sub = re.sub(rf'^{re.escape(BOOK)}\s*[:,–-]\s*', '', cover_sub) or SUBTITLE  # no 'Manitoba Micro' twice
        m = re.match(r'\s*<h2[^>]*>(.*?)</h2>\s*', fh, re.S)
        if m:
            cover_sub2 = re.sub('<[^>]+>', '', m.group(1)).strip()
            fh = fh[m.end():]
        while True:  # short tagline paragraphs ("A book for kindergarten to grade 4") duplicate the level badge
            m = re.match(r'\s*<p>(.*?)</p>\s*', fh, re.S)
            if not m or len(re.sub('<[^>]+>', '', m.group(1)).split()) > 20:
                break
            fh = fh[m.end():]
        front = (ffm, ftitle, fh, ftoc)
    if not os.path.exists(os.path.join(d, 'glossary.md')) and files:
        warn(f'textbook/src/{level}', 'no glossary.md')

    pdfname = f'manitoba-micro-textbook-{level}.pdf'
    if not chapters and os.path.exists(os.path.join(TB, 'pdf', pdfname)):
        os.remove(os.path.join(TB, 'pdf', pdfname))  # stale PDF of a level with no chapters
    has_pdf = pdf and bool(chapters)
    out_dir = os.path.join(TB, level)
    os.makedirs(out_dir, exist_ok=True)

    def page(pagenums=None, for_print=False):
        side, ptoc, secs = [], [], []
        pagecss = [f'@page {{ @top-left {{ content: {css_str(f"{BOOK} · {label}")}; }} }} @page title {{ @top-left {{ content: none; }} }}']
        if front:
            side.append('<li><a href="#front">About this book</a></li>')
        for num, title, h, toc, fm in chapters:
            sub = ''.join(f'<li><a href="#{i}">{n}</a></li>' for i, n in toc if not LISTY.search(n) and not re.match('check your', n, re.I))
            side.append(f'<li><a href="#ch{num}"><span class="n">{num}</span> {html.escape(title)}</a>' + (f'<ul>{sub}</ul>' if sub else '') + '</li>')
            pn = (pagenums or {}).get(f'ch{num}', '')
            ptoc.append(f'<li><a href="#ch{num}"><span class="n">{num}</span><span class="t">{html.escape(title)}</span><span class="dots"></span><span class="pg">{pn}</span></a></li>')
            curr = fm.get('curriculum') or []
            if isinstance(curr, str):
                curr = [curr]
            pagecss.append(f'@page ch{num} {{ @top-right {{ content: {css_str(f"{num} · {title}")}; }} }}')
            secs.append(f'''<section class="chapter" id="ch{num}" style="page: ch{num}">
<header class="opener"><p class="kicker">Chapter {num}</p><h1>{html.escape(title)}</h1>{('<p class="codes">Curriculum: ' + ', '.join('<span>' + html.escape(str(c)) + '</span>' for c in curr) + '</p>') if curr else ''}</header>
{h}
</section>''')
        cpages = load_coloring(level)
        if cpages:
            side.append('<li><a href="#coloring">Colouring pages</a></li>')
            pn = (pagenums or {}).get('coloring', '')
            ptoc.append(f'<li><a href="#coloring"><span class="n"></span><span class="t">Colouring pages</span><span class="dots"></span><span class="pg">{pn}</span></a></li>')
            figs = []
            for cp in cpages:
                src = f'../coloring/{level}/{cp["file"]}'
                meet = ''
                if cp.get('mag') and cp['mag'] in TAXA:
                    sl = first_slide(cp['mag'])
                    meet = (f' <a class="mag" href="{html.escape(GAME_URL + "#" + (f"slide={sl}&" if sl else "") + "meet=" + cp["mag"] + "&band=" + LEVELS[level][0])}" '
                            f'target="_blank" rel="noopener" data-print="{html.escape(TAXA[cp["mag"]])}">{html.escape(TAXA[cp["mag"]])}</a>')
                figs.append(f'<figure class="colorpage"><img src="{src}" alt="{html.escape(cp.get("title", ""))}">'
                            f'<figcaption><b>{html.escape(cp.get("title", ""))}</b> {html.escape(cp.get("caption", ""))}{meet}'
                            f' <a class="printme" href="{src}" target="_blank" rel="noopener">Print this page</a></figcaption></figure>')
            secs.append(f'<section class="chapter coloring" id="coloring" style="page: coloring"><header class="opener"><p class="kicker">Colour me!</p><h1>Colouring pages</h1></header>'
                        f'<p class="colorintro">Print a page, grab your pencils, and colour the microbes. Real microbes have colours too: look for them in the game!</p>{"".join(figs)}</section>')
        if gl:
            side.append('<li><a href="#glossary">Glossary</a></li>')
            pn = (pagenums or {}).get('glossary', '')
            ptoc.append(f'<li><a href="#glossary"><span class="n"></span><span class="t">Glossary</span><span class="dots"></span><span class="pg">{pn}</span></a></li>')
            items = []
            for k in sorted(gl):
                term, dfn = gl[k]
                dh = markdown.markdown(resolve_links(dfn, level, gl, (f'textbook/src/{level}/glossary.md', 0)))
                dh = re.sub(r'^<p>|</p>$', '', dh.strip())
                items.append(f'<dt id="g-{slug(term)}">{html.escape(term)}</dt><dd>{ext_links(dh)}</dd>')
            secs.append(f'<section class="chapter glossary" id="glossary" style="page: gloss"><header class="opener"><p class="kicker">Words to know</p><h1>Glossary</h1></header><dl>{"".join(items)}</dl></section>')
        fronth = f'<section class="front" id="front" style="page: front"><h1 class="front-title">About this book</h1>{CREDITS_HTML}</section>'
        if front:
            fm, ftitle, fh, _ = front
            fronth = f'<section class="front" id="front" style="page: front"><h1 class="front-title">About this book</h1>{fh}{CREDITS_HTML}</section>'
        if not chapters:
            secs.append('<section class="chapter empty"><header class="opener"><h1>Being written</h1></header><p>The chapters of this level are being written. Please check back soon, or try another level.</p></section>')
        pdfbtn = f'<a class="pill pdf" href="../pdf/{pdfname}" download>⬇ <span class="lw">Download</span> PDF</a>' if has_pdf or os.path.exists(os.path.join(TB, 'pdf', pdfname)) else ''
        doc = f'''<!doctype html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#3d2c7d">
<title>{BOOK} textbook · {label}</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📖</text></svg>">
<link rel="stylesheet" href="../book.css">
<link rel="manifest" href="../../manifest.webmanifest"><link rel="apple-touch-icon" href="../../icons/icon-180.png">
<style>{''.join(pagecss)}</style>
</head>
<body class="level-{level}">
<input type="checkbox" id="navtoggle" class="navtoggle" aria-hidden="true">
<header class="bar">
  <a class="brand" href="{GAME_URL}" title="Back to the game"><span class="logo" aria-hidden="true">🔬</span><span>Manitoba <b>Micro</b></span></a>
  <label for="navtoggle" class="pill navbtn" title="Contents">☰ <span class="lw">Contents</span></label>
  {level_switch(level)}
  <span class="spacer"></span>
  {pdfbtn}
  <a class="round" href="{GAME_URL}" title="Back to the game" aria-label="Back to the game">🎮</a>
</header>
<nav class="sidebar" aria-label="Contents"><p class="sidehead">{label} book</p><ol>{''.join(side)}</ol><p class="sidefoot"><a href="../">All levels</a> · <a href="{GAME_URL}">Play the game</a></p></nav>
<label for="navtoggle" class="scrim" aria-hidden="true"></label>
<main>
<section class="titlepage" style="page: title">
  <p class="tp-logo" aria-hidden="true">🔬</p>
  <h1 class="tp-title">{BOOK}</h1>
  <p class="tp-sub">{html.escape(cover_sub)}</p>
  {f'<p class="tp-sub2">{html.escape(cover_sub2)}</p>' if cover_sub2 else ''}
  <p class="tp-level">{label} · {readers}</p>
  <a class="tp-play" href="{GAME_URL}#band={band}"><b>🎮 Play {BOOK}</b><span>{short_url(GAME_URL)}</span></a>
  <p class="tp-foot">A textbook for the {BOOK} microscope game</p>
  <p class="tp-credits">Written by {AUTHORED} · Reviewed by {REVIEWED}<br>Supervised by {SUPERVISOR}, Department of Environment and Geography, University of Manitoba</p>
</section>
<nav class="printtoc" style="page: toc"><h2>Contents</h2><ol>{''.join(ptoc)}</ol></nav>
{fronth}
{''.join(secs)}
</main>
<script>
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(new URL('../../sw.js', location.href)).catch(() => {{}});
// the header wraps differently on each phone: measure it, so the page, the contents drawer and jumps to a heading
// all start just below it
(() => {{ const bar = document.querySelector('.bar'); if (!bar) return;
  const fit = () => document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  fit(); new ResizeObserver(fit).observe(bar); addEventListener('load', () => {{ fit(); if (location.hash) {{ const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }} }}); }})();
// close the phone contents drawer after a jump
document.querySelectorAll('.sidebar a[href^="#"]').forEach(a => a.addEventListener('click', () => {{ document.getElementById('navtoggle').checked = false; }}));
</script>
</body>
</html>
'''
        if for_print:  # a PDF travels: relative links (game, other levels) become deployed addresses; #ids stay internal
            base = urllib.parse.urljoin(GAME_URL, f'textbook/{level}/')
            doc = re.sub(r'(<a\b[^>]*?\bhref=")(?!#|https?:|mailto:)([^"]*)"',
                         lambda m: m.group(1) + html.escape(urllib.parse.urljoin(base, html.unescape(m.group(2)))) + '"', doc)
        return doc

    index = os.path.join(out_dir, 'index.html')
    open(index, 'w', encoding='utf-8').write(page())
    pages = None
    if has_pdf:
        out = os.path.join(TB, 'pdf', pdfname)
        os.makedirs(os.path.dirname(out), exist_ok=True)
        pindex = os.path.join(out_dir, '.print.html')  # beside index.html so ../book.css and fonts resolve
        try:
            open(pindex, 'w', encoding='utf-8').write(page(None, True))
            if print_pdf(pindex, out):
                pages = find_pages(out, chapters, bool(gl), bool(load_coloring(level)))
                if pages:
                    open(pindex, 'w', encoding='utf-8').write(page(pages, True))
                    print_pdf(pindex, out)
                    open(index, 'w', encoding='utf-8').write(page(pages))  # screen copy keeps numbers hidden by CSS
        finally:
            if os.path.exists(pindex):
                os.remove(pindex)
    return len(chapters), pages


# ---------------------------------------------------------------- PDF
def print_pdf(index, out):
    chrome = shutil.which('google-chrome') or shutil.which('chromium') or shutil.which('chromium-browser')
    if not chrome:
        warn('pdf', 'google-chrome not found; PDF skipped')
        return False
    with tempfile.TemporaryDirectory() as prof:
        cmd = ['timeout', '180', chrome, '--headless=new', '--disable-gpu', '--no-sandbox', '--no-pdf-header-footer',
               f'--user-data-dir={prof}', '--run-all-compositor-stages-before-draw', '--virtual-time-budget=15000',
               f'--print-to-pdf={out}', 'file://' + index]
        r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode != 0 or not os.path.exists(out):
        warn('pdf', f'chrome failed ({r.returncode}): {r.stderr.strip()[-300:]}')
        return False
    return True


def load_coloring(level):
    """Colouring pages for a level: textbook/src/coloring/<level>/pages.json plus its SVG files."""
    p = os.path.join(SRC, 'coloring', level, 'pages.json')
    if not os.path.exists(p):
        return []
    pages = [c for c in json.load(open(p, encoding='utf-8')) if os.path.exists(os.path.join(SRC, 'coloring', level, c.get('file', '')))]
    return pages


def find_pages(pdf, chapters, glossary, coloring=False):
    """Page where each chapter opens: the page whose text starts (after the running head) with 'Chapter N'."""
    if not shutil.which('pdftotext'):
        return None
    txt = subprocess.run(['pdftotext', '-enc', 'UTF-8', pdf, '-'], capture_output=True, text=True).stdout
    pages = txt.split('\f')
    want = {f'ch{n}': f'Chapter {n}' for n, *_ in chapters}
    if glossary:
        want['glossary'] = 'Words to know'
    if coloring:
        want['coloring'] = 'Colour me!'
    found = {}
    for pno, ptxt in enumerate(pages, 1):
        lines = [l.strip() for l in ptxt.splitlines() if l.strip()][:6]
        for key, kick in want.items():
            if key not in found and kick in lines:
                found[key] = pno
    missing = [k for k in want if k not in found]
    if missing:
        warn('pdf', f'could not find the page of {", ".join(missing)}; contents printed without those numbers')
    return found


# ---------------------------------------------------------------- landing page
def build_landing(counts):
    cards = []
    for lv, (band, lab, readers) in LEVELS.items():
        n = counts.get(lv, 0)
        cards.append(f'<a class="levelcard" data-band="{band}" href="{lv}/"><b>{lab}</b><span>{readers}</span><small>{n} chapter{"s" if n != 1 else ""}{"" if n else " (being written)"}</small><em class="yours">Your game level</em></a>')
    open(os.path.join(TB, 'index.html'), 'w', encoding='utf-8').write(f'''<!doctype html>
<html lang="en-CA">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="theme-color" content="#3d2c7d">
<title>{BOOK} textbook</title>
<link rel="icon" href="data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='.9em' font-size='90'>📖</text></svg>">
<link rel="stylesheet" href="book.css">
<link rel="manifest" href="../manifest.webmanifest"><link rel="apple-touch-icon" href="../icons/icon-180.png">
</head>
<body class="landing">
<header class="bar">
  <a class="brand" href="{GAME_URL}" title="Back to the game"><span class="logo" aria-hidden="true">🔬</span><span>Manitoba <b>Micro</b></span></a>
  <span class="spacer"></span>
  <a class="round" href="{GAME_URL}" title="Back to the game" aria-label="Back to the game">🎮</a>
</header>
<main class="landing-main">
  <h1>📖 The {BOOK} textbook</h1>
  <p class="lede">{SUBTITLE}: the same book written four times, from Kindergarten to university. Pick your level.</p>
  <div class="levelcards">{''.join(cards)}</div>
  <p class="small">Each book is one page you can read here, or download as a PDF to print.</p>
</main>
<script>
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register(new URL('../sw.js', location.href)).catch(() => {{}});
// the header wraps differently on each phone: measure it, so the page, the contents drawer and jumps to a heading
// all start just below it
(() => {{ const bar = document.querySelector('.bar'); if (!bar) return;
  const fit = () => document.documentElement.style.setProperty('--bar', bar.offsetHeight + 'px');
  fit(); new ResizeObserver(fit).observe(bar); addEventListener('load', () => {{ fit(); if (location.hash) {{ const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (t) t.scrollIntoView(); }} }}); }})();
// the game remembers its level as manitoba-micro.band; mark that book
try {{ const b = JSON.parse(localStorage.getItem('manitoba-micro.band')); const c = document.querySelector('.levelcard[data-band="' + b + '"]'); if (c) c.classList.add('mine'); }} catch (e) {{}}
</script>
</body>
</html>
''')


def main():
    args = [a for a in sys.argv[1:] if not a.startswith('-')]
    pdf = '--no-pdf' not in sys.argv
    levels = args or list(LEVELS)
    for a in levels:
        if a not in LEVELS:
            sys.exit(f'unknown level {a}; use {", ".join(LEVELS)}')
    # figures: fresh copy of the non-SVG ones (SVGs are inlined into the page)
    fd = os.path.join(TB, 'figures')
    if os.path.isdir(os.path.join(SRC, 'figures')):
        os.makedirs(fd, exist_ok=True)
        for f in os.listdir(os.path.join(SRC, 'figures')):
            shutil.copy2(os.path.join(SRC, 'figures', f), fd)
    # colouring pages: served as files so a teacher can print one on its own
    for lv in LEVELS:
        cs = os.path.join(SRC, 'coloring', lv)
        if os.path.isdir(cs):
            cd = os.path.join(TB, 'coloring', lv)
            os.makedirs(cd, exist_ok=True)
            for f in os.listdir(cs):
                if f.endswith('.svg'):
                    shutil.copy2(os.path.join(cs, f), cd)
    counts = {}
    for lv in LEVELS:
        d = os.path.join(SRC, lv)
        counts[lv] = len([f for f in os.listdir(d) if re.match(r'\d+-', f) and not f.startswith('00') and f.endswith('.md')]) if os.path.isdir(d) else 0
    for lv in levels:
        n, pages = build_level(lv, pdf)
        extra = ''
        if pdf and n:
            extra = f', PDF {"with page numbers in contents" if pages else "without contents page numbers"}'
        print(f'{lv}: {n} chapter{"s" if n != 1 else ""} → textbook/{lv}/index.html{extra}')
    build_landing(counts)
    if WARN:
        print(f'\n{len(WARN)} warning{"s" if len(WARN) != 1 else ""}:')
        for w in WARN:
            print('  ' + w)
    sys.exit(0)


if __name__ == '__main__':
    main()
