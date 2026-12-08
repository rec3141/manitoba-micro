# Graded science vocabulary (copy)

The graded vocabulary list lives in its own repo: **https://github.com/rec3141/science-vocab-by-grade**.
It has 8,335 science and explanation words with the grade at which students know or are taught them, sources,
licences and the build scripts.

This folder holds what the game uses:

| file | what it is |
|---|---|
| `science_vocab_by_grade.csv`, `general_word_grades.tsv` | copies from science-vocab-by-grade@7d431d6 (CC BY-NC-SA 4.0); refresh by copying them again |
| `scripts/vocab_lookup.py`, `scripts/common.py` | the word flagger (`python3 -I docs/vocab/scripts/vocab_lookup.py intermediate "text"`) |
| `scripts/audit.py` → `audit.md` | the game's card text (`tools/chat/*.json`) measured against the list, with writing rules |
| `data/audit_rewrites.tsv`, `data/writing_rules.md` | hand-written simpler wordings and the rules that `audit.py` puts into `audit.md` |
