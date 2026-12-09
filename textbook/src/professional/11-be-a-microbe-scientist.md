---
title: Be a microbe scientist
chapter: 11
curriculum: [SCI.K.D.1, SCI.3.D.2, SCI.3.D.3, SCI.7.D.1, SCI.7.D.3, SCI.10.D.2, SCI.10.D.3, SCI.10.D.11, SCI.K.A.1, 1-1-15, 4-1-05, 4-1-17, S2-1-08, B12-5-03]
---

# Be a microbe scientist

The earlier chapters treated Manitoba Micro as a window onto microbes. This chapter treats it as a data set: 939 genomes on 12 slides, each slide a summary of between 9 and 48 real water or ice samples. That is enough to pose and test real questions, as long as we are clear about what the data can and cannot say. The chapter is for university students who want a sandbox for quantitative reasoning, and for teachers who want inquiry activities at several grade levels. It closes with two matters that are as much a part of doing science as statistics: knowledge systems other than Western science, and the question of who gets to see themselves as a scientist.

## What kind of evidence is in the game?

Before asking a question, know your instrument. The game holds five layers of evidence, each with its own reliability.

1. **Slides** are clusters of samples. Samples were grouped by Ward's minimum-variance method[^ward1963] on Hellinger-transformed relative abundances,[^legendre2001] then each slide shows the cluster-mean profile, cut to the most abundant MAGs that together make up 95% of it (Chapter 12). A slide is therefore an *average community*, not a photograph of one drop.
2. **Percentages** on a microbe's card are [[term:relative abundance]]: its share of the genome copies of all on-slide MAGs, estimated from mean read depth. They are compositional. If one microbe doubles, every other share falls even if nothing else changed.[^weiss2017]
3. **Traits** (swims, glides, light-powered pump, nitrogen fixer and so on) come from rules applied to gene annotations (Chapter 12). They are hypotheses about [[term:genetic potential]].
4. **Card and chat text** was written by AI agents from each genome's dossier. Every sentence of the chat knowledge base is tagged (genome), (relatives) or (guess). The chat itself is a small language model playing the microbe from that knowledge base. It is a model voice, not the microbe and not a scientist.
5. **The 🗺️ map** shows sampling sites at coordinates rounded to 0.01°, and the 🧩 taxonomy map places each microbe on the GTDB tree (Chapter 8).

Treat layer 1 and 2 as measurements with known transformations, layer 3 as inference, and layer 4 as a secondary source you should check against layer 3.

!!! caveat "Caveat: a talking microbe is a model"
    Legacy outcome 1-1-15 asks young students to "recognize that some information they receive about living things is not scientific in nature. Examples: movie animals talking". SCI.7.D.3 says that "models are metaphorical representations of phenomena." The chat can be wrong: it may overstate a (guess) or invent a detail its knowledge base does not hold. Teach students to ask "how do you know?" and to check the answer on the card or in this book. That habit is the real lesson.

## Asking good questions

Questions about the game fall on a ladder.

- **Descriptive:** What is the most common microbe on [[slide:sea-d]]? How many different microbes are drawn on [[slide:group-e]]?
- **Comparative:** Is the share of rhodopsin carriers higher in sea ice than in deep water? Do freshwater and marine slides share any genomes?
- **Associational:** Across slides, does the share of light-using microbes rise where light is greater?
- **Mechanistic:** *Why* does *Sulfurimonas* bloom in oiled tanks?

Each rung needs more evidence. The game answers descriptive questions directly and comparative ones with care. Associational questions need many independent units, and 12 slides is a small sample. Mechanistic questions need experiments or measurements the game does not contain, but the game is an excellent source of hypotheses for them.

A good question for the game is **specific** (names slides, traits or taxa), **answerable from the evidence layers above**, and **honest about scale** (slide-level means, not single drops). "Do microbes like cold?" is too vague. "Is the share of MAGs with cold-shock protein genes higher on sea-ice slides than on river slides?" is answerable. Its result would still need careful interpretation, because cold-shock proteins are widespread.

!!! think "Think about it"
    The renewed framework's Strand D, from SCI.3.D.3 ("a hypothesis is a prediction") to SCI.7.D.1 (collect data systematically "to detect potential errors and minimize bias"), asks students to make predictions before looking. Before opening [[slide:sea-f]], write down what share of its microbes you expect to carry a light-powered pump, and why.

## Investigation 1: who uses light?

Proteorhodopsin was discovered in an uncultured marine bacterium's genome fragment in 2000.[^beja2000] Light was later shown to stimulate the growth of a proteorhodopsin-containing marine flavobacterium,[^gomez2007] and a distinct family, the heliorhodopsins, turned up in metagenomes with no proven pumping function.[^pushkarev2018] The game marks a pump rhodopsin with "🌈 light-powered pump" and a heliorhodopsin with "mystery light protein". Here are two ways to measure light use on a slide, computed from the game's data.

| Slide | MAGs with a pump rhodopsin | Share of cells in rhodopsin carriers | Share without the top microbe |
|---|---|---|---|
| Arctic Sea Ice | 48 / 98 (49%) | 65% | 50% (without [[mag:sea-binette_209]]) |
| Prairie Bloom Lakes | 35 / 76 (46%) | 49% | 42% |
| Arctic Green Layer | 42 / 137 (31%) | 46% | 41% |
| Winnipeg Rivers | 42 / 136 (31%) | 32% | 34% |
| Lake Winnipeg | 32 / 91 (35%) | 31% | 36% |
| Sea-Ice Tanks, Churchill | 35 / 153 (23%) | 29% | 19% |
| Deep Arctic Ocean | 15 / 107 (14%) | 22% | 10% (without [[mag:sea-binette_384]]) |
| Hudson Bay Coast | 45 / 206 (22%) | 9% | 10% |

The pattern looks tidy: sea ice and surface layers high, the deep ocean low. Three checks show why it must be read with care.

**One microbe can carry a slide.** [[mag:sea-binette_209]], an *Aquiluna* actinobacterium with four rhodopsin genes including an actinorhodopsin, is 30.6% of cells on the Arctic Sea Ice slide. Take it out and the share falls from 65% to 50%. In the deep Arctic, [[mag:sea-binette_384]] (*Polaribacter*) is the top microbe at 13.6%, and it carries a rhodopsin. Without it the deep share falls from 22% to 10%. A rhodopsin carrier 80–200 m down is not using sunlight there. It is more likely a surface population that sank with particles, or one that also lives in the green layer above, where Mabo is also the top microbe.

**Two metrics, two answers.** Counting genomes (49% of MAGs) and weighting by abundance (65% of cells) answer different questions: "how common is the trait among kinds?" versus "how common among cells?". Neither is wrong. State which you used.

**Correlation is not causation.** SCI.10.D.2/3 make this point explicitly. Sea-ice slides differ from deep slides in light, temperature, salinity, nutrients and the season of sampling all at once. The table cannot separate them. It suggests a hypothesis, light selects for rhodopsin carriers, that an experiment could test, for example by incubating ice-water communities under light and dark.

## Investigation 2: how many microbes make up a drop?

The number of MAGs drawn on a slide is the number needed to reach 95% of the cluster-mean abundance. It ranges from 49 ([[slide:group-e]]) to 206 ([[slide:sea-c]]). This is not richness in the ecological sense, because only assembled genomes count. It mixes richness with [[term:evenness]]: a slide dominated by a few microbes needs fewer of them to reach 95%. On the 2025 oil tanks ([[slide:sea-g]]) one microbe, [[mag:sea-binette_202]], is 39% of cells, and 102 microbes are drawn. On the Hudson Bay coast no microbe exceeds 14%, and 206 are drawn.

A student activity: rank the 12 slides by the share held by their single most abundant microbe and by the number of microbes drawn, then plot one against the other. Predict the sign of the relationship first. Then discuss what *disturbance* (an oil spill, a bloom) might do to evenness. This matches S2-1-08, "document biodiversity in a local or regional ecosystem," and B12-5-03, choosing "tools or procedures to determine and monitor biodiversity". Metagenomics is a natural extension of quadrats and transects.

!!! caveat "Caveat: sample size and pooling"
    The slides pool different numbers of samples (9 to 48). A slide built from more samples averages over more variation and tends to need more microbes to reach 95%. A fair comparison of diversity would work sample by sample, with rarefaction or coverage-based estimators. The sample-level data are kept private (Chapter 12), so treat slide comparisons as illustrations, not tests.

## Investigation 3: genome size and lifestyle

Genome size is on every dossier, and it varies more than tenfold. Median sizes by phylum, over all on-slide MAGs:

| Phylum | MAGs | Median size (Mb) | Range (Mb) |
|---|---|---|---|
| Patescibacteriota | 23 | 0.83 | 0.61–1.61 |
| Thermoproteota (archaea) | 6 | 1.08 | 0.59–3.98 |
| Actinomycetota | 81 | 1.49 | 0.65–5.22 |
| Pseudomonadota | 382 | 2.86 | 0.50–6.50 |
| Bacteroidota | 292 | 2.92 | 0.85–8.88 |
| Planctomycetota | 53 | 4.77 | 0.76–9.24 |

Two stories hide in this table. Small free-living genomes, such as the 0.93 Mb freshwater SAR11 genome [[mag:dastool-maxbin_001]], reflect [[term:genome streamlining]]: selection in nutrient-poor water for small cells with few genes, first documented in marine SAR11[^giovannoni2005] and in its freshwater sister group LD12.[^henson2018] Fonny is the top microbe on [[slide:group-b]] (27.3% of cells) and on [[slide:group-e]] (30.2%). Small genomes in Patescibacteriota mean something else: these bacteria lack many core pathways and are thought to live on or with other cells.[^brown2015] [[mag:sea-binette_904]] is a complete-looking, single-contig genome of 639 kb with no TCA cycle and no respiratory chain. Its genome says "dependent", whatever its cell may do.

!!! caveat "Caveat: MAG size is an estimate"
    A MAG's length is the sum of its contigs. True genome size is roughly length ÷ completeness, but CheckM2 estimates completeness from the genes it expects to find, and lineages with reduced genomes, like Patescibacteriota, are where those expectations are weakest. Contamination adds foreign DNA. Compare sizes between groups, not single genomes to the nearest kilobase.

## Investigation 4: comparing Churchill tank communities

The Churchill sea-ice tanks held oiled and clean tanks under the same ice and weather, but the game's slides are not that experiment. They are composition-based clusters: [[slide:sea-a]] (48 samples) is mostly control tanks, [[slide:sea-b]] (46 samples) comes from the 2024 oil experiment, and [[slide:sea-g]] (19 samples) pools oiled and clean tanks from 2025. There is no paired before-and-after series. *Sulfurimonas* ([[mag:sea-binette_202]]) holds 0.16%, 9.1% and 39.3% of the three cut profiles. Students can record each microbe's share on each slide, ask which shares differ most, and give two possible explanations. A displayed share can rise even when the organism's absolute abundance falls, and a microbe missing from a slide's bars has only fallen outside the displayed set. Chapter 10 lays out why the *Sulfurimonas* signal, if it is an oil effect, is probably an indirect, secondary response. Testing an oil effect would need treatment, tank identity, sampling time, biological replicates and an independent absolute-abundance measurement for each sample. Discussion questions for a design lesson: What is the experimental unit (a tank, a sample, a slide)? How many units are in each group? What would replication look like? Why does clustering samples by community similarity, then comparing clusters, risk circular reasoning if the oil changed the community? (The clusters were defined by the communities themselves, so "oiled" and "control" slides are not independent groups chosen in advance.)

## Investigation 5: a lake microbe on the shore of Hudson Bay

Here is a puzzle that rewards careful reading of the data. The freshwater dataset includes nine samples from the Churchill Marine Observatory on Hudson Bay, taken in December 2024, which form the slide [[slide:group-e]]. Its most common microbe, at 30.2% of cells, is Fonny, the same Pelagibacteraceae genome that tops the Manitoba Lakes slide. The marine dataset, sampled at the same observatory and along the same coast, has its own *Fontibacterium* genome, [[mag:sea-binette_646]]. It is only 54% complete and makes up just 0.35% of the Sea-Ice Tanks slide and 0.25% of the Hudson Bay Coast slide.

Students can generate several hypotheses. (a) The December samples held fresher water: under winter ice, river discharge can spread as a low-salinity layer along a coast. Winter work on another subarctic river plume entering Hudson Bay found that freshwater communities, including cosmopolitan freshwater genera, persisted under the ice into the brackish plume.[^blais2024] (b) The two *Fontibacterium* MAGs may be the same or related populations recovered separately. The two datasets were assembled and binned independently, so one population can appear under two different identifiers, and a population too sparse in one assembly may be recovered poorly or not at all. (c) Sample handling or sequencing batch may have played a role.

How would you choose between them? Salinity and temperature for each sample would test (a). Comparing the two genomes by [[term:average nucleotide identity]] would test (b): values of about 95% or more usually mean the same species. Blank controls and run metadata would address (c). None of these can be answered from the game alone, which is the point. Good investigations end with a clear statement of the next measurement, and a sense of which explanation is most likely now. This exercise also teaches a general lesson for data reuse (Chapter 12). Identifiers are local to a dataset. The same organism can wear different names in different assemblies, and the absence of a MAG from a slide is not proof that the organism was absent from the water.

!!! try "Try it in the game"
    Pick any two slides and write one comparative question about them before you look. Then zoom in on each slide, open the cards of its five most common microbes and record their traits. Use the 🧩 taxonomy map to see whether the common microbes come from the same few branches of the tree. Finally, ask one microbe in the chat "how do you know?" about one of its claims, and check the answer against its card.

## Indigenous knowledge systems and water

The renewed Manitoba framework opens every grade, K–10, with the same outcome, SCI.K.A.1 and its counterparts: First Nations, Métis and Inuit ways of knowing, "land-based learning; outdoor learning; intersections with Western science". The legacy outcomes 4-1-05 and 4-1-17 ask students to consider "alternate explanations… based on traditional knowledge" and "how traditional knowledge contributes to our understanding of plant and animal populations". SCI.10.D.11 names collaboration among scientists, governments and Indigenous Peoples.

Many of the game's sampling sites are on lakes, rivers and coasts that are the homelands of First Nations, Métis and Inuit communities, who have watched these waters for generations. Their observations of ice, water colour, fish health and seasonal change are knowledge in their own right. They are not simply data for Western science to use. One widely discussed framework for bringing the two together is Etuaptmumk, or Two-Eyed Seeing, described by Mi'kmaw Elder Albert Marshall: seeing from one eye with the strengths of Indigenous knowledges and from the other with the strengths of Western science, and using both eyes together. Applied to research on water, the framework asks for relationships, shared decision-making and respect for knowledge holders from the start of a project, not consultation at the end.

This book does not describe specific Indigenous teachings about microbes or water, because such knowledge belongs to its holders and should be shared by them, in their own terms. For teachers, the practical guidance is:

- Invite an Elder, Knowledge Holder or Knowledge Keeper (as the C.3 examples in every grade suggest), following your school division's protocols, and let them decide what to share.
- Treat land- and water-based learning as a way of knowing, not only as a setting for Western science.
- Respect community data rights. First Nations principles of ownership, control, access and possession (OCAP) apply to research data about First Nations communities and lands. The game does not publish sample names or exact coordinates, partly for this reason.
- Co-develop any Indigenous content for classroom use with local Knowledge Keepers rather than adapting it from secondary sources.

## Science identity

Strand B of the renewed framework, Science Identity, asks students to see themselves as people who do science. A metagenome is a good place to start, because it is so full of the unknown. By Bakta's own count, the median on-slide freshwater MAG has about 73% of its proteins labelled hypothetical or of unknown function, and the median marine MAG about 54%. Many genera carry only code names (Chapter 8). [[mag:sea-binette_202]] lists "why I bloomed in the oiled tanks" among its unknowns. A Grade 9 student who wonders whether a heliorhodopsin does anything stands at the same frontier as the researchers who named it.

Science identity grows when students:

- **do real analyses with real data**, as in the investigations above, and see that their answers could be new;
- **meet scientists who resemble them**, including northern, rural, Indigenous and newcomer scientists working on Manitoba waters (Chapter 10 lists the careers involved);
- **are allowed to be uncertain**: the (guess) tags in the chat files are a model of honest science, not an admission of failure;
- **connect science to places they care about**: a home lake, a beach, the river through town.

!!! curriculum "Manitoba curriculum"
    **Kindergarten–Grade 2.** SCI.K.D.1: "everyone can ask questions about the world and try to explain what is happening." Legacy 1-1-15: recognize information that is "not scientific in nature", such as talking animals. Frame the chat as pretend.
    **Grades 3–6.** SCI.3.D.2 (data from observations and measurements) and SCI.3.D.3 ("a hypothesis is a prediction"); legacy 4-1-05 and 4-1-17 on traditional knowledge.
    **Grades 7–9.** SCI.7.D.1 (collect data systematically "to detect potential errors and minimize bias"); SCI.7.D.3 ("models are metaphorical representations of phenomena").
    **Grade 10.** SCI.10.D.2/3, correlation is not causation (Investigation 1); SCI.10.D.11, collaboration among scientists, governments and Indigenous Peoples; S2-1-08, document biodiversity (Investigation 2).
    **Grade 12 Biology.** B12-5-03: "select and use appropriate tools or procedures to determine and monitor biodiversity in an area".
    **All grades K–10.** SCI.K.A.1 and its counterparts: First Nations, Métis and Inuit ways of knowing; Strand B, science identity.
    **Interdisciplinary Topics in Science 40S (draft).** C8, patterns and trends, regression and statistical analysis, fits the rhodopsin and genome-size tables.

## Check your understanding

1. Rewrite "Do microbes like light?" as a question the game's data can answer, and say which evidence layer you would use.
2. The Arctic Sea Ice slide has 65% of cells in rhodopsin carriers but 49% of its MAGs carry one. Explain the difference, and say when each number is the right one to report.
3. Why might a rhodopsin carrier be the most common microbe in water 80–200 m deep? Give two explanations and a way to tell them apart.
4. Fonny (0.93 Mb) and Minny (0.64 Mb) both have small genomes. Explain why the same observation means something different for each.
5. Identify the experimental unit in the Churchill oil-tank comparison and one reason why comparing slides is weaker than comparing tanks.
6. Describe two practices that respect Indigenous knowledge systems when planning a water-microbiology unit with a class.

## References

- Béjà O, Aravind L, Koonin EV, et al. (2000). Bacterial rhodopsin: evidence for a new type of phototrophy in the sea. *Science* 289(5486):1902-1906. [doi:10.1126/science.289.5486.1902](https://doi.org/10.1126/science.289.5486.1902)
- Blais M-A, Vincent WF, Vigneron A, et al. (2024). Diverse winter communities and biogeochemical cycling potential in the under-ice microbial plankton of a subarctic river-to-sea continuum. *Microbiol Spectr* 12(5):e0416023. [doi:10.1128/spectrum.04160-23](https://doi.org/10.1128/spectrum.04160-23)
- Brown CT, Hug LA, Thomas BC, et al. (2015). Unusual biology across a group comprising more than 15% of domain Bacteria. *Nature* 523(7559):208-211. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
- Giovannoni SJ, Tripp HJ, Givan S, et al. (2005). Genome streamlining in a cosmopolitan oceanic bacterium. *Science* 309(5738):1242-1245. [doi:10.1126/science.1114057](https://doi.org/10.1126/science.1114057)
- Gómez-Consarnau L, González JM, Coll-Lladó M, et al. (2007). Light stimulates growth of proteorhodopsin-containing marine Flavobacteria. *Nature* 445(7124):210-213. [doi:10.1038/nature05381](https://doi.org/10.1038/nature05381)
- Henson MW, Lanclos VC, Faircloth BC, et al. (2018). Cultivation and genomics of the first freshwater SAR11 (LD12) isolate. *ISME J* 12(7):1846-1860. [doi:10.1038/s41396-018-0092-2](https://doi.org/10.1038/s41396-018-0092-2)
- Legendre P, Gallagher ED (2001). Ecologically meaningful transformations for ordination of species data. *Oecologia* 129(2):271-280. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
- Pushkarev A, Inoue K, Larom S, et al. (2018). A distinct abundant group of microbial rhodopsins discovered using functional metagenomics. *Nature* 558(7711):595-599. [doi:10.1038/s41586-018-0225-9](https://doi.org/10.1038/s41586-018-0225-9)
- Ward JH (1963). Hierarchical grouping to optimize an objective function. *J Am Stat Assoc* 58(301):236-244. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
- Weiss S, Xu ZZ, Peddada S, et al. (2017). Normalization and microbial differential abundance strategies depend upon data characteristics. *Microbiome* 5(1):27. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)

[^ward1963]: Ward (1963). *J Am Stat Assoc*. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
[^legendre2001]: Legendre and Gallagher (2001). *Oecologia*. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
[^weiss2017]: Weiss et al. (2017). *Microbiome*. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)
[^beja2000]: Béjà et al. (2000). *Science*. [doi:10.1126/science.289.5486.1902](https://doi.org/10.1126/science.289.5486.1902)
[^gomez2007]: Gómez-Consarnau et al. (2007). *Nature*. [doi:10.1038/nature05381](https://doi.org/10.1038/nature05381)
[^pushkarev2018]: Pushkarev et al. (2018). *Nature*. [doi:10.1038/s41586-018-0225-9](https://doi.org/10.1038/s41586-018-0225-9)
[^giovannoni2005]: Giovannoni et al. (2005). *Science*. [doi:10.1126/science.1114057](https://doi.org/10.1126/science.1114057)
[^henson2018]: Henson et al. (2018). *ISME J*. [doi:10.1038/s41396-018-0092-2](https://doi.org/10.1038/s41396-018-0092-2)
[^brown2015]: Brown et al. (2015). *Nature*. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
[^blais2024]: Blais et al. (2024). *Microbiol Spectr*. [doi:10.1128/spectrum.04160-23](https://doi.org/10.1128/spectrum.04160-23)
