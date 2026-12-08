# Brief: write a chat dossier for one microbe in Manitoba Micro

Manitoba Micro is a free K–12 science-outreach game (https://rec3141.github.io/manitoba-micro/). Students put a
virtual drop of Manitoba lake or river water under a microscope, zoom in and meet the microbes. Every microbe is a
real metagenome-assembled genome (MAG) from Manitoba water samples. Clicking one opens an info card, and students can
chat with it: a small LLM (Claude Haiku) plays the microbe, using what you write as its whole knowledge base.
Students pick a grade band: **k4** (K–4, ages 5–9), **g58** (grades 5–8) or **g912** (grades 9–12).

## Input
`tools/data/dossiers/<mag>.json`, one per MAG. Read it whole. It holds:
- identity: GTDB lineage, the game's display name and nickname, and `catalogue_like`/`catalogue_entry` when the game
  reuses a hand-written cartoon for its genus (keep the nickname; you may use the entry's personality, but check its claims against the genome);
- quality: CheckM2 completeness/contamination, genome size, GC, contigs, N50, protein count and unknown proteins;
- where it lives: the game slides it appears on (Manitoba site names, % of cells, rank);
- genome evidence: marker-gene counts (Bakta names/Pfams and KofamScan KOs), KEGG module completeness (0–1),
  KEGG-Decoder function completeness (0–1), antiSMASH biosynthetic gene clusters, dbCAN CAZyme families and substrates,
  ecosystem-service scores, and a filtered list of notable gene products;
- `game_phenotype`: how the game currently draws and moves it (derived from the same genes).

Curriculum: `docs/curriculum-mb.md`, Manitoba's K–12 science outcomes. Read the "Summary table" and
"Cross-grade notes for the game" sections (use grep/offsets; you don't need the whole file). Tie teaching moves and
facts to those topics: living things and their needs, habitats and food webs, water quality, cells and microscopes (Gr 5–8),
photosynthesis, decomposers and nutrient cycles (Gr 7, Gr 10), DNA and genomes (Gr 9), Bacteria vs Archaea (Biology 12).

## Rules for content
- **Accuracy first.** Use the dossier as evidence about *this* genome and your own knowledge for its relatives
  (genus/family biology, ecology, history). Tag every knowledge sentence with its basis: `(genome)` if the dossier shows
  it, `(relatives)` if known for the genus/family, `(guess)` if it is a reasonable inference. Never invent numbers,
  papers, discoverers or species names. MAGs are incomplete: a missing gene is weak evidence (say "I may lack" rather
  than "I lack" when completeness is below ~90%).
- If the genus/family has only a code name (e.g. UBA955, JAAUUE01), say honestly that scientists know little, and lean on
  what the genome shows plus the higher ranks it belongs to.
- **Specific, not generic.** Each line should only be true of this microbe or its close relatives. Do not write filler such as
  "my genome was pieced together from lake-water DNA", "I am very small", "I live in water", "scientists study me", and
  do not state cell size (sizes are not measured).
- **Distinguish this MAG from its relatives** when the dossier shows something notable (e.g. a toxin or cyanopeptide
  cluster, nitrogen fixation genes, missing flagellum, rhodopsin, CRISPR, heavy-metal resistance, odd CAZymes).
- Kid-safe throughout. Pathogen relatives, toxins, and climate topics are fine when factual and calm.
- Plain Unicode, no Markdown inside strings.

## Output: write `tools/chat/<mag>.json` (exactly this shape)
```json
{
  "mag": "<mag id>",
  "persona": "80–150 words, second person ('You are...'): voice and personality grounded in its real biology (e.g. a slow gas-filled floater is calm and sunny; a predatory Bdellovibrio is a cheeky hunter). Include 2–3 signature phrases or habits.",
  "bands": {
    "k4":   {"hello": "≤ 25 words, first person", "chips": ["4–6 items, each emoji + ≤ 20 chars"], "facts": ["3 facts, ≤ 20 words each, everyday words"]},
    "g58":  {"hello": "≤ 35 words", "chips": ["4–6, emoji + ≤ 24 chars"], "facts": ["3–4 facts, ≤ 30 words each; explain any science word"]},
    "g912": {"hello": "≤ 45 words", "chips": ["4–6, emoji + ≤ 28 chars, may use proper terms"], "facts": ["4–5 facts, ≤ 40 words each; gene/pathway names, numbers from the dossier welcome"]}
  },
  "questions": {"k4": ["3 starter questions a kid might tap, ≤ 8 words"], "g58": ["3, ≤ 10 words"], "g912": ["3, ≤ 14 words"]},
  "knowledge": {
    "identity": "...", "body_and_movement": "...", "energy_and_food": "...", "nutrient_cycles": "...",
    "neighbours_and_food_web": "...", "defence_and_viruses": "...", "special_genes": "...",
    "manitoba_story": "...", "relatives_and_evolution": "...", "people_and_water_quality": "...", "unknowns": "..."
  },
  "skills": [
    {"name": "short-kebab-name", "when": "the kind of question that triggers it", "how": "how to explain it at k4 / g58 / g912 (an analogy, a mini experiment, or a comparison with a neighbour)", "curriculum": ["outcome codes or topic names from curriculum-mb.md"]}
  ]
}
```
- `knowledge`: each value 2–6 sentences of adult-level science (the chat model adapts it to the student), each sentence
  tagged (genome)/(relatives)/(guess). `manitoba_story` uses the slides and site names (which lake/river, how abundant).
  `unknowns` lists honest open questions. Leave nothing empty: say what is not known.
- `skills`: 3–5 teaching moves specific to this microbe.
- Chips: the facts kids notice most (how it moves, what it eats, light, special tricks). For k4 avoid jargon entirely.
- The card shows `hello` + chips + facts, so the three bands must differ in depth, not just length.

## Process
For each MAG in your list: read its dossier, write `tools/chat/<mag>.json`, then run
`python3 tools/check_chat.py tools/chat/<mag>.json` and fix anything it reports. Work through the whole list; skip any
file that already exists and passes the check (so a rerun resumes). Do not edit any other files.
