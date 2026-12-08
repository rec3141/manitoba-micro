## Recommended rules for the writing brief

"Grade" means `grade_estimate` in `science_vocab_by_grade.csv`, or `grade` in
`general_word_grades.tsv` for everyday words. Check any text with
`python3 -I docs/vocab/scripts/vocab_lookup.py <basic|intermediate|advanced> "text"`,
which prints every word above the band's ceiling.

**All bands**

- One idea per sentence. Say what a thing *does* before (or instead of) its name.
- Never use enzyme, gene or molecule names (words ending in *-ase*, *-ose*, *-an*,
  *-ate*/*-ite*, gene symbols such as *nosZ*). Describe the job instead: "a protein that cuts sugars".
  These words are most of the "ungraded" words in the audit.
- *Algae* is a grade-13 word in both testing sources, although Manitoba's curriculum
  uses it by Grade 10. Define it every time a microbe first uses it: "algae (tiny plant-like living things)".
- Use the microbe's chips for the easiest words, not the hardest: in Intermediate, 27% of chip
  words are above Grade 8, the highest rate of any field.

**Basic (K–4): ceiling Grade 4, target Grade 3**

- Use only words graded 3 or lower. Allow at most one Grade 4 word in a sentence, and none above Grade 4.
- No science terms except *microbe*, which needs a definition the first time ("a microbe, a living
  thing too small to see"). Do not use *cell*, *bacteria*/*bacterium*, *archaeon*, *gene*, *protein*,
  *oxygen* or *molecule* (all Grade 5–12).
- Swap list: bacterium/archaeon → "tiny living thing"; algae → "tiny green plant-like things";
  oxygen → "the air animals breathe"; molecules/chemicals → "tiny bits", "stuff"; budding → "growing
  a bump that breaks off"; drift → "float"; zoom → "zip"; polar bear → "white bear".
- At most 10 words in a sentence (the current average is 5.5), no numbers above 100, no units.

**Intermediate (5–8): ceiling Grade 8, target Grade 6**

- Use words graded 6 or lower freely, and Grade 7–8 words when needed.
- At most one word above Grade 8 in a sentence. It must be a curriculum term (gene, genome,
  enzyme, bacterium, nitrate, flagellum, cyanobacteria) and must be defined in the same sentence.
- No Grade 13 words at all. Replace them with plain words: rhodopsin → "a light-catching protein";
  pili → "tiny hairs"; chemotaxis → "swimming toward food"; motility → "moving";
  nitrous oxide → "laughing gas, which warms the planet".
- At most two science terms in a sentence and 15 words in a sentence. Chips have at most
  4 words and no word above Grade 8.

**Advanced (9–12): ceiling Grade 12, target Grade 10**

- Use words graded 10 or lower freely, and Grade 11–12 words when needed.
- At most one Grade 13 (post-secondary) term in a sentence, defined at first use
  ("carotenoids, orange pigments"). Never use ungraded technical words.
- At most 20 words in a sentence, and at most one new term in each fact.

**For the chat model's system prompt**: give the band's ceiling and target grade, the "never
use" rule for enzyme and molecule names, and the swap list for the band. Also give a short
allow-list of the band's science terms, for example
`band in (basic)` and `confidence != low` rows of the CSV for Basic.
