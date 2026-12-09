# Manitoba Micro textbook: shared spec

An aquatic microbiology textbook written four times, once per game level, opened from a 📖 button in the game.
Each level is a complete book on its own, with the same chapter plan at different depth. Writers and the
builder work at the same time, so everyone follows this file exactly.

## Levels (folder = level key in the game)

| folder | game band | readers | words per chapter | reading level |
|---|---|---|---|---|
| `basic` | `k4` | K–4 (read aloud to younger kids) | 250–500 | words graded ≤ 4, sentences ≤ 10 words |
| `intermediate` | `g58` | Grades 5–8 | 700–1,200 | ≤ grade 8, one defined curriculum term per sentence |
| `advanced` | `g912` | Grades 9–12 | 1,500–2,500 | ≤ grade 12, one defined post-secondary term per sentence |
| `professional` | `pro` | university, teachers, scientists | 2,500–4,000 | full technical vocabulary, cited |

The reading-level rules are those in `tools/chat_brief.md` ("Reading level"); check prose with
`python3 tools/check_textbook.py textbook/src/<level>/<file>.md` (written by the builder; until it exists use
`python3 -I docs/vocab/scripts/vocab_lookup.py <basic|intermediate|advanced> "sentence"`).

## Chapter plan (same files at every level; a level may merge or skip a section inside a chapter, never a chapter)

1. `01-what-is-a-microbe.md` — sizes, cells, the three domains, viruses (are they alive?)
2. `02-microscopy.md` — lenses, magnification and resolution, wet mounts, stains, fluorescence and electron microscopes; how the game's zoom and cartoon scale relate to real microscopes
3. `03-shapes-and-movement.md` — cocci, rods, spirals, filaments, colonies; flagella, run-and-tumble, gliding, gas vesicles
4. `04-energy-and-food.md` — photosynthesis (oxygenic, anoxygenic, rhodopsins), decomposers, chemolithotrophs, fermentation and respiration
5. `05-nutrient-cycles.md` — carbon, nitrogen, phosphorus, sulfur; eutrophication and cyanobacterial blooms in Lake Winnipeg
6. `06-microbial-ecology.md` — communities, food webs, the microbial loop, viruses and predators, biofilms and partners, seasons and ice
7. `07-genomics.md` — DNA and genes; how the game's microbes were found: water sampling, DNA extraction, nanopore sequencing, assembly, binning into MAGs, completeness and contamination, annotation (use docs/PIPELINE.md for what was actually done)
8. `08-taxonomy.md` — naming and ranks, the tree of life, GTDB, why many microbes have only code names; the game's taxonomy map 🧩
9. `09-manitoba-waters.md` — the game's slides: Lake Winnipeg and its basins, Winnipeg rivers, prairie lakes and blooms, Hudson Bay, Churchill sea-ice tanks and the oil-spill experiments, the High Arctic cruise
10. `10-microbes-and-people.md` — drinking water, toxins and blooms, pathogens (calm and factual), oil spills, climate and greenhouse gases, careers
11. `11-be-a-microbe-scientist.md` — investigations and activities using the game, asking good questions, Indigenous knowledge systems and water (respectful, general, no invented specifics), science identity

Professional also gets `12-methods-and-data.md`: the full data pipeline, tools and versions as far as docs/PIPELINE.md states them, data limits and caveats, how to reuse the data.

## File format (Markdown, read by Python-Markdown with the extensions `extra`, `admonition`, `toc`, `attr_list`)

```markdown
---
title: Looking closely
chapter: 2
curriculum: [SCI.5.E.13, 7-1-13, S1-1-13]
---

# Looking closely

Prose… link microbes with [[mag:dastool-vamb_534]] (shows the nickname, links to its card) or
[[mag:dastool-vamb_534|this long green chain]]; link a slide with [[slide:group-c]]; a level-appropriate
glossary term with [[term:flagellum]] (shows the word, with its definition on hover and in the glossary).

!!! curriculum "Manitoba curriculum"
    Grade 7 Interactions within Ecosystems: 7-1-13 use a microscope to observe… (quote or close paraphrase,
    from docs/curriculum-mb.md only; give the code)

!!! try "Try it in the game"
    Zoom to ×400 on [[slide:group-c]] and find …

!!! think "Think about it"
    Question for the reader.

!!! fact "Did you know?"
    A short surprising fact.

![A cell under three magnifications](figures/intermediate-02-magnification.svg)
```

- Box types allowed: `curriculum`, `try`, `think`, `fact`, `note` (professional also `caveat`). Every chapter has at
  least one `curriculum` box and one `try` box, and ends with `## Check your understanding` (3–6 questions; basic: 3).
- Microbe and slide ids must exist in the game: list them with
  `python3 -c "import json;t=open('js/data-real.js').read();d=json.loads(t[t.index('{'):t.rstrip().rstrip(';').rindex('}')+1]);[print(m,v.get('nickname'),v.get('name')) for m,v in d['taxa'].items()]"`
  and slide ids/names from `d['samples']`. Facts about a microbe come from `tools/data/dossiers/<mag>.json` and
  `tools/chat/<mag>.json`; do not invent genome facts. Prefer microbes with striking, well-supported traits.
  Freshwater ids have no prefix, marine ids start with `sea-` (marine slides `sea-a`…`sea-g` go live soon; use them).
- Curriculum codes and wording only from `docs/curriculum-mb.md`; both renewed (SCI.*) and legacy codes are fine.
- Figures: optional, simple hand-written SVG (viewBox, no external refs, readable when printed in greyscale),
  saved as `textbook/src/figures/<level>-<chapter>-<slug>.svg`. Text in SVG uses font-family "inherit".
- Professional: cite only peer-reviewed primary literature, with `[^key]` footnotes and a `## References` list per
  chapter (DOI links). Cite only sources you have verified exist (WebSearch/WebFetch if available); never invent DOIs.
- Basic, Intermediate, Advanced: no citations. Instead link to encyclopedia pages for further reading, inline as
  ordinary Markdown links and in a `## Learn more` list at the end of each chapter: Basic and Intermediate use
  Simple English Wikipedia (`https://simple.wikipedia.org/wiki/...`), falling back to Wikipedia when there is no Simple
  page; Advanced uses Wikipedia (`https://en.wikipedia.org/wiki/...`). Use only pages you have checked exist.
- Plain, warm, accurate. Kid-safe. Canadian spelling (colour, metre, centre).
- Also write `textbook/src/<level>/00-front.md` (title page text, a short "how to use this book" for students and
  teachers, and the curriculum overview for that level) and `textbook/src/<level>/glossary.md`
  (`term: definition` lines, sorted, every `[[term:...]]` used in the book defined at that level).

## Output (built by `tools/build_textbook.py`)

- `textbook/index.html` — pick a level; remembers the game's level.
- `textbook/<level>/index.html` — the whole book on one page: contents sidebar, chapters, boxes, glossary, print styles.
- `textbook/pdf/manitoba-micro-textbook-<level>.pdf` — typeset with headless Chrome `--print-to-pdf` from a print
  stylesheet: A4/Letter-safe margins, title page, contents with page numbers if feasible, running heads,
  page numbers, chapter openers on new pages, boxes that don't split, figures and links printed as text.
- In the game, a 📖 button opens `textbook/<level>/` for the current level (new tab), and microbe cards may link
  to the chapter that features them.
