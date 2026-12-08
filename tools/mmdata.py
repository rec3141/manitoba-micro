"""Dataset registry for the Manitoba Micro data pipeline (see docs/PIPELINE.md).

Each dataset's raw inputs live in tools/data/<name>/ (git-ignored), with MAG ids already prefixed by its
id_prefix (fetch_dataset.py does that), so tables from different datasets can be merged safely."""
import os, csv, json, gzip
H = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(H); DATA = os.path.join(H, 'data')
DATASETS = json.load(open(os.path.join(H, 'datasets.json')))


def ddir(name):
    return os.path.join(DATA, name)


def tsv(name, f):
    p = os.path.join(ddir(name), f)
    return {r['mag']: r for r in csv.DictReader(open(p), delimiter='\t')} if os.path.exists(p) else {}


def merged_tsv(f, names=None):
    out = {}
    for n in names or DATASETS:
        out.update(tsv(n, f))
    return out


def merged_extra(names=None):
    out = {}
    for n in names or DATASETS:
        p = os.path.join(ddir(n), 'mag_dossier_extra.json.gz')
        if os.path.exists(p):
            out.update(json.load(gzip.open(p)))
    return out


def merged_modules(names=None):
    """MAG -> {KEGG module: completeness} from each dataset's microscape kegg_heatmap.json; also module names."""
    mods, names_ = {}, {}
    for n in names or DATASETS:
        p = os.path.join(ddir(n), 'microscape', 'kegg_heatmap.json')
        if os.path.exists(p):
            k = json.load(open(p))
            for m, row in zip(k['mag_ids'], k['matrix']):
                mods[m] = dict(zip(k['module_ids'], row))
            names_.update(zip(k['module_ids'], k['module_names']))
    return mods, names_


def available():
    """Datasets that have been fetched (have mag_depths.tsv)."""
    return [n for n in DATASETS if os.path.exists(os.path.join(ddir(n), 'mag_depths.tsv'))]
