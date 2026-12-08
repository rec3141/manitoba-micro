# Revision brief: Grade 9–12 card text

The first pass made the `g912` band read like a methods section, e.g.
"My partial 4.3 Mb genome holds a complete type-II anoxygenic reaction center, a 100%-matching carotenoid cluster,
a complete Sox module, C-P lyase, urease and a homoserine-lactone quorum-sensing cluster."
A Grade 9–12 student (Science 10, Biology 11/12) should enjoy reading it in one breath.

Rewrite ONLY `bands.g912` (hello, chips, facts) and `questions.g912` in `tools/chat/<mag>.json`. Leave every other
field untouched. Use the file's own `knowledge` section and `tools/data/dossiers/<mag>.json` for accuracy.

Style for g912:
- **hello** (≤ 30 words): one or two big ideas about how this microbe lives, in a friendly voice. At most ONE technical
  term, and explain it in passing. No lists of genes or modules, no Mb/GC/% completeness, no "type-II", "Sox", "C-P lyase".
- **chips** (4–5, emoji + ≤ 22 chars): plain-language traits, the kind a teen remembers: "🟣 Purple solar panels",
  "🧪 Eats urea", "📣 Talks to its neighbours". Proper terms only if short and well known (photosynthesis, nitrogen fixation, CRISPR).
- **facts** (4, ≤ 30 words each): each one idea connected to Grade 9–12 science: DNA and genomes (Gr 9), nutrient cycles and
  eutrophication (Gr 10), cells/metabolism/evolution, Bacteria vs Archaea (Bio 12). Name at most one gene or pathway per
  fact and say what it does. One fact may use a real number from the dossier (genome size, % of cells, rank) if it makes a point.
  Keep the honesty: "my genome suggests", "relatives are known to".
- **questions.g912** (3, ≤ 12 words): curious, not quiz-like: "How can you use light without making oxygen?"

Process: for each MAG in your list, edit the file, then run `python3 tools/check_chat.py tools/chat/<mag>.json` and fix
what it reports. Do not touch other files or run git.
