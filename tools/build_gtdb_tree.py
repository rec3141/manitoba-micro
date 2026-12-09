#!/usr/bin/env python3
"""Build one GTDB-based tree of every microbe in the game and write js/phylo-gtdb.js.

GTDB-Tk ran separately on the freshwater and marine MAGs, in split mode: a backbone tree plus eight
class-level trees for bacteria, one tree for archaea, all mostly reference genomes. Microbes with a close
ANI match to a reference were classified without tree placement. To get one tree of exactly the game's
microbes:

1. Within a class: each game MAG is anchored to its nearest reference genome in the class-level tree it was
   placed in (or, for an ANI-only classification, to that reference). The reference-only tree, identical in
   both runs, is pruned to the anchors and each MAG hangs off its anchor at its own distance from it.
2. Between classes: each class is represented by the reference genome nearest to one of its bins in a
   backbone tree; the backbone, pruned to those references, gives how the classes join.
3. Archaea come from the archaeal tree the same way and join the bacteria at the root.

Inputs (git-ignored, copied from Grex): tools/data/gtdb/{freshwater,marine}/gtdbtk_trees/*.tree and
gtdbtk_taxonomy.tsv. Branch lengths are GTDB's (substitutions per site in the marker alignment).
"""
import csv, glob, json, os, re, sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
GT = os.path.join(HERE, 'data', 'gtdb')
DATASETS = {'freshwater': '', 'marine': 'sea-'}


# ---------- a small array-based Newick tree (the GTDB trees are too deep for recursive parsers) ----------
class Tree:
    def __init__(self, text):
        self.parent, self.length, self.name, self.kids = [], [], [], []
        stack, cur, i, n = [], self._new(-1), 0, len(text)
        self.root = cur
        while i < n:
            ch = text[i]
            if ch == '(':
                c = self._new(cur); self.kids[cur].append(c); stack.append(cur); cur = c; i += 1
            elif ch == ',':
                p = stack[-1]; c = self._new(p); self.kids[p].append(c); cur = c; i += 1
            elif ch == ')':
                cur = stack.pop(); i += 1
            elif ch == ':':
                j = i + 1
                while j < n and text[j] not in ',();[': j += 1
                self.length[cur] = float(text[i + 1:j] or 0); i = j
            elif ch == ';': break
            elif ch == '[':
                i = text.index(']', i) + 1
            else:
                j = i
                if ch == "'":
                    j = text.index("'", i + 1) + 1; nm = text[i + 1:j - 1]
                else:
                    while j < n and text[j] not in ',():;[': j += 1
                    nm = text[i:j].strip()
                if not self.kids[cur]: self.name[cur] = nm  # internal labels (support, taxa) are ignored
                i = j
        self.leaf = {self.name[v]: v for v in range(len(self.parent)) if not self.kids[v] and self.name[v]}

    def _new(self, p):
        self.parent.append(p); self.length.append(0.0); self.name.append(''); self.kids.append([])
        return len(self.parent) - 1

    def depths(self):
        d = [0.0] * len(self.parent); order = [self.root]
        for v in order:
            for c in self.kids[v]: d[c] = d[v] + self.length[c]; order.append(c)
        return d, order

    def nearest(self, keep, targets):
        """For each leaf in targets, the nearest leaf in keep (a set of node ids) and the distance to it."""
        d, order = self.depths()
        INF = float('inf'); best = [(INF, -1)] * len(self.parent)  # nearest kept leaf below each node: (distance down, leaf)
        for v in reversed(order):
            if not self.kids[v]:
                if v in keep: best[v] = (0.0, v)
            else:
                b = (INF, -1)
                for c in self.kids[v]:
                    x = best[c][0] + self.length[c]
                    if x < b[0]: b = (x, best[c][1])
                best[v] = b
        out = {}
        for t in targets:
            u, up, b = t, 0.0, (INF, -1)
            while u != self.root:
                up += self.length[u]; u = self.parent[u]
                if best[u][0] + up < b[0]: b = (best[u][0] + up, best[u][1])
                if up > b[0]: break
            out[t] = b
        return out

    def prune(self, keep):
        """The subtree spanning the leaves in keep, single-child nodes merged: nested (name, length, kids)."""
        has = [False] * len(self.parent); _, order = self.depths()
        for v in reversed(order):
            has[v] = (v in keep) if not self.kids[v] else any(has[c] for c in self.kids[v])
        def build(v):  # iterative would be safer, but the pruned trees are shallow enough
            ks = [c for c in self.kids[v] if has[c]]
            if not ks: return [self.name[v], self.length[v], []]
            if len(ks) == 1:
                sub = build(ks[0]); sub[1] += self.length[v]; return sub
            return ['', self.length[v], [build(c) for c in ks]]
        sys.setrecursionlimit(100000)
        t = build(self.root); t[1] = 0.0
        return t


def acc(name):  # reference leaf name (GB_GCA_... / RS_GCF_...) -> accession
    return re.sub(r'^(GB_|RS_)', '', name)


def main():
    s = open(os.path.join(ROOT, 'js', 'data-real.js')).read()
    taxa = json.loads(s[s.index('{'):s.rindex('}') + 1])['taxa']
    game = {}  # game id -> (dataset, candidate names in the GTDB-Tk files)
    for gid in taxa:
        ds = 'marine' if gid.startswith('sea-') else 'freshwater'
        b = gid[len(DATASETS[ds]):]
        game[gid] = (ds, [b, b.replace('dastool-', '', 1)])

    tax = {}  # (dataset, bin) -> GTDB-Tk row
    for ds in DATASETS:
        for row in csv.DictReader(open(os.path.join(GT, ds, 'gtdbtk_taxonomy.tsv')), delimiter='\t'):
            tax[(ds, row['user_genome'])] = row
    cls = lambda L: (re.search(r'c__([^;]*)', L or '') or [None, ''])[1]
    dom = lambda L: 'Archaea' if 'd__Archaea' in (L or '') else 'Bacteria'

    trees = {}  # (dataset, tree key) -> Tree
    def tree(ds, key):
        if (ds, key) not in trees:
            f = {'ar53': 'gtdbtk.ar53.classify.tree', 'backbone': 'gtdbtk.backbone.bac120.classify.tree'}.get(key, f'gtdbtk.bac120.classify.tree.{key}.tree')
            trees[(ds, key)] = Tree(open(os.path.join(GT, ds, 'gtdbtk_trees', f)).read())
        return trees[(ds, key)]
    CLASS_TREES = ['1', '2', '3', '4', '5', '6', '7', '8', 'ar53']

    # 1. anchor every game MAG to a reference leaf of a class-level tree
    anchor = {}   # gid -> (tree key, reference name, distance)
    refhome = {}  # reference accession -> tree key (searched lazily for ANI-only microbes)
    for key in CLASS_TREES:
        for ds in DATASETS:
            T = tree(ds, key)
            mine = {}
            for gid, (d2, names) in game.items():
                if d2 != ds or gid in anchor: continue
                for nm in names:
                    if nm in T.leaf: mine[T.leaf[nm]] = gid; break
            if mine:
                refs = {v for nm, v in T.leaf.items() if re.match(r'^(GB_|RS_)', nm)}
                for v, (dist, r) in T.nearest(refs, list(mine)).items():
                    anchor[mine[v]] = (key, T.name[r], dist)
        T = tree('freshwater', key)
        for nm in T.leaf:
            if re.match(r'^(GB_|RS_)', nm): refhome.setdefault(acc(nm), (key, nm))
    for gid, (ds, names) in game.items():  # ANI-only classifications sit next to their reference
        if gid in anchor: continue
        row = next((tax[(ds, nm)] for nm in names if (ds, nm) in tax), None)
        ref = row and row.get('closest_genome_reference')
        if ref and ref in refhome:
            key, nm = refhome[ref]
            ani = float(row.get('closest_genome_ani') or 97)
            anchor[gid] = (key, nm, max(0.002, (100 - ani) / 100 * 0.5))
    lost = [g for g in game if g not in anchor]
    print(f'anchored {len(anchor)} of {len(game)} microbes; not placed: {len(lost)} {lost[:6]}')

    # within each class-level tree: prune the reference-only tree to its anchors, hang the microbes on them
    lineage = {gid: taxa[gid].get('lineage', '') for gid in game}
    def subtree(key, gids):
        T = tree('freshwater', key)
        by_ref = defaultdict(list)
        for g in gids: by_ref[anchor[g][1]].append(g)
        t = T.prune({T.leaf[r] for r in by_ref})
        def hang(n):
            if n[2]: n[2] = [hang(c) for c in n[2]]; return n
            ms = by_ref[n[0]]
            leaves = [[g, anchor[g][2], []] for g in ms]
            return ['', n[1], leaves] if len(leaves) > 1 else [leaves[0][0], n[1] + leaves[0][1], []]
        return hang(t)

    # group bacteria by class, then join the classes through the backbone
    bac = defaultdict(list); arc = []
    for g in anchor:
        if anchor[g][0] == 'ar53' or dom(lineage[g]) == 'Archaea': arc.append(g)
        else: bac[cls(lineage[g]) or '?'].append(g)
    # each class's backbone representative: the reference nearest to a bin of that class, in either run
    rep = {}
    for ds in DATASETS:
        B = tree(ds, 'backbone')
        refs = {v for nm, v in B.leaf.items() if re.match(r'^(GB_|RS_)', nm)}
        want = {}
        for (d2, bn), row in tax.items():
            c = cls(row['classification'])
            if d2 == ds and c in bac and c not in rep and bn in B.leaf: want.setdefault(c, B.leaf[bn])
        for c, (dist, r) in zip(want, [B.nearest(refs, [v])[v] for v in want.values()]):
            rep.setdefault(c, B.name[r])
    B = tree('freshwater', 'backbone')
    missing = [c for c in bac if c not in rep or rep[c] not in B.leaf]
    print(f'classes {len(bac)}, with a backbone place {len(bac) - len(missing)}; without: {missing}')
    by_rep = defaultdict(list)
    for c in bac:
        if c not in missing: by_rep[rep[c]].append(c)
    bt = B.prune({B.leaf[r] for r in by_rep})
    def classnode(c):  # a class's microbes may sit in more than one class-level tree; join those at the class
        parts = defaultdict(list)
        for g in bac[c]: parts[anchor[g][0]].append(g)
        subs = [subtree(k, gs) for k, gs in parts.items()]
        return subs[0] if len(subs) == 1 else ['', 0.0, subs]
    def graft(n):
        if n[2]: n[2] = [graft(k) for k in n[2]]; return n
        cs = by_rep[n[0]]
        subs = [classnode(c) for c in cs]  # two classes sharing a representative become siblings
        return ['', n[1], subs] if len(subs) > 1 else [subs[0][0], n[1] + subs[0][1], subs[0][2]]
    bact = graft(bt)
    extra = [classnode(c) for c in missing]  # classes the backbone could not place hang from the bacterial root
    if extra: bact = ['', 0.0, [bact] + extra]
    arch = subtree('ar53', arc) if arc else None
    root = ['', 0.0, [x for x in (bact, arch) if x]]
    if arch: bact[1] = max(bact[1], 0.4); arch[1] = max(arch[1], 0.4)

    # microbes with no saved tree placement (classified in a GTDB-Tk run whose trees were not kept) join the
    # group of their closest placed relatives, by genus, else family, order, class or phylum
    def rank(L, r): return (re.search(r + r'__([^;]*)', L or '') or [None, ''])[1]
    under = {}
    def collect(n):
        ls = [n[0]] if not n[2] else [x for c in n[2] for x in collect(c)]
        under[id(n)] = set(ls); return ls
    collect(root)
    nodes = []
    def alln(n): nodes.append(n); [alln(c) for c in n[2]]
    alln(root)
    placed_by_taxonomy = 0
    for g in lost:
        for r in 'gfocp':
            want = rank(lineage[g], r)
            mates = {x for x in anchor if want and rank(lineage[x], r) == want}
            if not mates: continue
            node = min((n for n in nodes if n[2] and mates <= under[id(n)]), key=lambda n: len(under[id(n)]))
            pend = sorted(c[1] for c in node[2])[len(node[2]) // 2]
            node[2].append([g, pend, []]); under[id(node)].add(g); placed_by_taxonomy += 1
            break
    print(f'placed by taxonomy (no saved tree placement): {placed_by_taxonomy}')

    # Newick out, with the game's ids as leaf names
    def nwk(n):
        lab = (n[0] if not n[2] else '')
        return ('(' + ','.join(nwk(c) for c in n[2]) + ')' if n[2] else lab) + f':{n[1]:.5f}'
    leaves = []
    def walk(n):
        if n[2]: [walk(c) for c in n[2]]
        elif n[0] in game: leaves.append(n[0])
    walk(root)
    text = nwk(root) + ';'
    out = os.path.join(ROOT, 'js', 'phylo-gtdb.js')
    with open(out, 'w') as fh:
        fh.write('// GENERATED by tools/build_gtdb_tree.py from the GTDB-Tk trees of the freshwater and marine runs.\n')
        fh.write('// One tree of every microbe in the game, with GTDB branch lengths. Do not edit by hand.\n')
        fh.write('window.MM_GTDB_TREE = ' + json.dumps(text) + ';\n')
    print(f'wrote {out}: {len(leaves)} microbes, {len(text) // 1024} KB')


if __name__ == '__main__':
    main()
