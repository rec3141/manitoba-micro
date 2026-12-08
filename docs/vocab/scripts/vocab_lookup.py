"""Grade lookup for any word: merged science list first, then the general norms.

    from vocab_lookup import Lookup
    lk = Lookup(); lk.grade('decomposers')  # -> (grade, source) or (None, None)

Also usable as a flagger:  python3 -I vocab_lookup.py basic "text to check"
"""
import csv
import os
import re
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import VOCAB, band_of  # noqa: E402

CEILING = {'basic': 4, 'intermediate': 8, 'advanced': 12}
TARGET = {'basic': 3, 'intermediate': 6, 'advanced': 10}
SUFFIXES = [('ies', 'y'), ('es', ''), ('s', ''), ('ed', ''), ('ed', 'e'), ('ing', ''),
            ('ing', 'e'), ('ly', ''), ('er', ''), ('est', ''), ("'s", '')]


class Lookup:
    def __init__(self):
        self.sci = {}
        self.phrases = {}
        with open(os.path.join(VOCAB, 'science_vocab_by_grade.csv'), newline='', encoding='utf-8') as f:
            for r in csv.DictReader(f):
                t = r['term'].lower()
                g = int(r['grade_estimate'])
                if ' ' in t:
                    self.phrases[t] = g
                else:
                    self.sci[t] = g
        self.gen = {}
        self.lemma = {}
        with open(os.path.join(VOCAB, 'general_word_grades.tsv'), newline='', encoding='utf-8') as f:
            for r in csv.DictReader(f, delimiter='\t'):
                self.gen[r['word']] = int(r['grade'])
                self.lemma[r['word']] = r['lemma']

    def _direct(self, w):
        if w in self.sci:
            return self.sci[w], 'science list'
        if w in self.gen:
            return self.gen[w], 'norms'
        lem = self.lemma.get(w)
        if lem and lem in self.sci:
            return self.sci[lem], 'science list'
        return None, None

    def grade(self, word):
        w = word.lower().replace('’', "'")
        g, s = self._direct(w)
        if g is not None:
            return g, s
        for suf, rep in SUFFIXES:
            if w.endswith(suf) and len(w) - len(suf) >= 3:
                g, s = self._direct(w[:-len(suf)] + rep)
                if g is not None:
                    return g, s
        if '-' in w:
            parts = [self.grade(p)[0] for p in w.split('-') if p]
            if parts and all(p is not None for p in parts):
                return max(parts), 'hyphen parts'
        return None, None


TOKEN = re.compile(r"[A-Za-z]+(?:['’-][A-Za-z]+)*")


def flag(text, band, lk=None):
    """Return [(word, grade)] for words above the band's ceiling (None = ungraded)."""
    lk = lk or Lookup()
    out = []
    for i, m in enumerate(TOKEN.finditer(text)):
        w = m.group()
        g, _ = lk.grade(w)
        if g is None and w[:1].isupper():
            continue  # probably a name
        if g is None or g > CEILING[band]:
            out.append((w, g))
    return out


if __name__ == '__main__':
    band, text = sys.argv[1], ' '.join(sys.argv[2:])
    for w, g in flag(text, band):
        print(f'{w}\t{g if g is not None else "ungraded"}\t{band_of(g) if g is not None else ""}')
