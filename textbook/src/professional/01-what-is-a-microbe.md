---
title: What is a microbe?
chapter: 1
curriculum: [SCI.K.E.4, SCI.1.E.9, SCI.5.E.13, SCI.6.C.2, 6-1-06, 6-1-07, SCI.8.E.18, SCI.8.E.21, 8-1-08, SCI.9.E.23, B12-4-05, 1-1-15]
---

# What is a microbe?

"Microbe" is a word about size, not about ancestry. It gathers together every organism too small to be seen
individually with the naked eye: bacteria and archaea, single-celled eukaryotes such as diatoms, ciliates and
flagellates, microscopic fungi, and (by courtesy, since they are not cells) the viruses that infect all of them. The
practical threshold is the resolving power of the human eye, roughly 0.1 mm at reading distance. Everything below it
was invisible until the seventeenth century, and most of it remained taxonomically invisible until the late twentieth,
when DNA sequences replaced shape and staining as the basis of classification.

This chapter sets out the vocabulary used throughout the book: what limits the size of a cell, how the three domains
of cellular life differ, where viruses fit, and how those general facts look in the 939 metagenome-assembled genomes
([[term:metagenome-assembled genome|MAGs]]) that populate Manitoba Micro. Every microbe you meet in the game is a
genome reconstructed from environmental DNA, not an organism grown in a laboratory, and that fact shapes almost every
claim in the chapters that follow.

## How small is small?

Prokaryotic cells span more than four orders of magnitude in linear dimension. At the small end are members of the
Patescibacteria (the [[term:candidate phyla radiation|Candidate Phyla Radiation]], CPR), which cryogenic electron microscopy of groundwater showed to have
cell volumes of about 0.009 µm³, close to the theoretical lower limit for a cell that must hold a genome, ribosomes and
the machinery to make proteins[^luef2015]. At the large end are the sulfur bacteria: *Thiomargarita namibiensis* cells
reach up to 0.75 mm in diameter, most of the volume being a nitrate-storing vacuole[^schulz1999], and *Thiomargarita
magnifica* forms filamentous cells about a centimetre long that keep their DNA inside membrane-bound compartments,
blurring one of the textbook distinctions between prokaryotes and eukaryotes[^volland2022]. Typical lake and ocean
bacterioplankton sit near the small end: most cells are 0.2 to 1 µm across, which is why
0.2 µm filters are the standard for collecting them and why many free-living aquatic cells are smaller than the
textbook *Escherichia coli* (about 1 × 2 µm).

![Sizes of microbes on a logarithmic scale, from viruses to centimetre-long Thiomargarita, with the resolution limits of the eye and the light microscope](figures/professional-01-size-scale.svg)

Size matters physiologically because surface area scales with the square of linear dimension and volume with its
cube. A small cell has a large [[term:surface-to-volume ratio]], so diffusion of nutrients across its membrane can keep pace
with the demands of its cytoplasm even when nutrients are scarce. Dilute open water favours small cells; the giants
cope by filling most of their volume with inert vacuole, so that the living cytoplasm is a thin layer close to the
surface. Size also controls who eats whom: heterotrophic nanoflagellates graze preferentially on larger bacteria,
and the smallest cells partly escape predation.

Genome size tracks cell size loosely. In the game's freshwater MAGs, assembled genome size runs from 0.61 to 7.47 Mb
(median 2.68 Mb); in the marine set from 0.50 to 9.24 Mb (median 2.86 Mb). The smallest complete examples are
Patescibacteria. [[mag:sea-binette_904]] (genus *Minusculum*, class Minisyncoccia) is a single contig of
639,056 bp encoding 730 proteins, estimated by CheckM2 to be 99.0% complete with 0.3% contamination; 533 of those 730
proteins have no assigned function. It carries nine pilus-related genes and no flagellar or chemotaxis genes, which is
consistent with the attached, host-dependent lifestyle described for its relatives. At the opposite end, a
Planctomycetota MAG from the marine data, [[mag:sea-binette_119]], is 9.24 Mb at 99.6% estimated completeness, more
than fourteen times larger. Small genomes in free-living aquatic bacteria are usually the product of
[[term:genome streamlining]], the loss of non-essential genes under selection for economy in nutrient-poor water. The
classic case is *Pelagibacter ubique* of the SAR11 clade[^giovannoni2005], whose freshwater sister lineage (LD12)
dominates several game slides, as discussed in Chapter 6.

!!! caveat "Caveat: assembled size is not genome size"
    A MAG's assembled length is a lower bound on the size of the real genome. The smallest MAG in the game,
    [[mag:sea-binette_646]] (genus *Fontibacterium*, 0.50 Mb), is only 54% complete by CheckM2, so its true genome is
    probably close to 0.9 Mb (0.50 / 0.54). When comparing genome sizes, divide by estimated completeness, and remember
    that the completeness estimate itself has an error of several percent. Contamination works the other way: a MAG
    with 7% contamination may carry a few hundred kilobases from another organism.

## Three domains of cellular life

Before 1977, living things were sorted into prokaryotes (no nucleus) and eukaryotes (nucleus). Comparing the sequences
of small-subunit ribosomal RNA, Carl Woese and George Fox found that the prokaryotes contained two lineages as
different from each other as either was from eukaryotes[^woesefox1977]. In 1990 Woese, Kandler and Wheelis formalized
the three [[term:domain|domains]], Bacteria, Archaea and Eucarya (now usually Eukarya), as the highest rank of
classification[^woese1990]. The choice of molecule was deliberate: the ribosome is universal, its RNA evolves slowly
enough to compare across all life, and its function is so constrained that lateral transfer is rare.

The domains differ in biochemistry as well as in sequence:

- **Bacteria** have membranes built of fatty acids joined to glycerol by ester bonds, a cell wall usually containing
  peptidoglycan, and a transcription machinery built around a simple multi-subunit RNA polymerase.
- **Archaea** have membrane lipids made of isoprenoid chains joined by ether bonds to glycerol-1-phosphate (the
  mirror image of the bacterial backbone), no peptidoglycan, and an RNA polymerase and DNA replication machinery that
  resemble those of eukaryotes more closely than those of bacteria.
- **Eukarya** have a nucleus, an endomembrane system, a cytoskeleton capable of phagocytosis, and mitochondria (or
  their remnants) derived from an alphaproteobacterial endosymbiont.

The three-domain tree has itself been revised by genomics. Metagenomic reconstruction of the Asgard archaea from deep
marine sediments revealed archaea carrying genes for proteins previously thought to be eukaryote-specific, such as
actin homologues and small GTPases involved in membrane trafficking[^spang2015]. The subsequent cultivation of an
Asgard archaeon, *Prometheoarchaeum syntrophicum*, after more than a decade of enrichment, showed a small cell with
long protrusions living in syntrophy with partners[^imachi2020]. These results support a "two-domain" topology in
which eukaryotes branch from within the Archaea, with the bacterial endosymbiont contributing the mitochondrion.
Genome-based trees of life built from tens of thousands of genomes also show that most of the diversity of Bacteria
lies in lineages with no cultured representative, including the CPR[^hug2016][^brown2015].

The game's freshwater and marine sets together contain 13 archaeal MAGs out of 939 (3 of 335 freshwater, 10 of 604
marine). The freshwater three are all Nitrososphaeraceae (phylum Thermoproteota), [[term:ammonia-oxidizing archaea]] from the
[[slide:group-c]] slide; [[mag:dastool-semibin_449]] carries two of the three KEGG markers for ammonia monooxygenase.
The marine archaea are mostly Marine Group II (Poseidoniales, phylum Thermoplasmatota) and *Nitrosopumilus*-like
Nitrosopumilaceae, concentrated on [[slide:sea-f]]. [[mag:sea-binette_228]], an MGIIb archaeon, is 96.1% complete
with 0.19% contamination in only six contigs, and represents about 2% of the reconstructed community on that slide.
No member of Marine Group II has been grown in pure culture, so everything known about these organisms, including
their shape, comes from DNA.

!!! fact "Did you know?"
    The first ammonia-oxidizing archaeon to be isolated, *Nitrosopumilus maritimus*, was cultured from a marine
    aquarium in 2005[^konneke2005]. Its relatives turned out to be among the most abundant cells in the deep ocean,
    and its discovery overturned the assumption that only bacteria carried out the first step of nitrification.

## Prokaryotic cell organization

"Prokaryote" remains a useful shorthand for cells without a nucleus, even though it does not name a natural group.
A bacterial or archaeal cell typically contains a single circular chromosome (some have several, or linear ones)
packed into a [[term:nucleoid]] that is not separated from the cytoplasm by a membrane; plasmids; 70S ribosomes;
and a cytoplasmic membrane that does the work mitochondria and chloroplasts do in eukaryotes, hosting the electron
transport chains, ATP synthase, and in phototrophs the photosynthetic apparatus. Outside the membrane, Gram-negative
bacteria have a thin peptidoglycan layer and an outer membrane; Gram-positive bacteria a thick [[term:peptidoglycan]] wall;
many bacteria and most archaea an [[term:S-layer]] of crystalline protein. Appendages include flagella, pili, stalks and
prosthecae, considered in Chapter 3.

The absence of a nucleus does not mean the absence of internal structure. Cyanobacteria have stacked thylakoid
membranes; many aquatic bacteria build gas vesicles, polyphosphate granules, glycogen or polyhydroxybutyrate stores;
Planctomycetota have extensive invaginations of the cytoplasmic membrane; magnetotactic bacteria build chains of
membrane-bound magnetite crystals. Most of these structures can be predicted from genes, which is how the game decides,
for example, which microbes carry gas vesicles (Chapter 3).

## Is a virus alive?

Viruses are genetic parasites: a nucleic acid genome packaged in a protein capsid (sometimes inside a lipid envelope),
with no ribosomes and no metabolism of its own. They replicate only inside a host cell, redirecting its machinery.
Aquatic viruses are astonishingly numerous: epifluorescence counts with nucleic-acid stains routinely find more virus
particles than prokaryotic cells in natural waters[^noble1998]. Viral lysis is a major cause of bacterial mortality,
and theory links it to the maintenance of diversity as well as to the release of dissolved organic matter back into
the water (the "viral shunt", Chapter 6)[^thingstad2000].

Whether viruses are alive depends on the definition. If life requires a cell with metabolism, viruses are not alive;
if life is the property of lineages that replicate, mutate and evolve by natural selection, viruses qualify while
inside a host. The discovery of [[term:giant virus|giant viruses]] complicated the argument. Mimivirus, isolated from amoebae, has a
1.2 Mb genome with about 900 protein-coding genes, including aminoacyl-tRNA synthetases and other translation components
once thought to define cellular life[^raoult2004]. Klosneuviruses, reconstructed from wastewater metagenomes, encode
synthetases for all twenty amino acids; phylogenetic analysis nevertheless showed that these genes were acquired from
hosts piecemeal rather than inherited from a cellular ancestor[^schulz2017]. Giant-virus genomes have also been found integrated into the
chromosomes of green algae[^moniruzzaman2020]. A useful
operational view is that viruses are not organisms but are biological entities whose genes, ecology and evolution are
inseparable from those of cells.

### Why the game has no virus characters (yet)

For a metagenomic pipeline, the virus question is practical rather than philosophical. Binning groups contigs by
sequence composition and coverage (Chapter 7), and nothing prevents a cluster of phage or giant-virus contigs from
becoming a "bin". CheckM2, which estimates completeness with a machine-learning model trained on bacterial and
archaeal genomes, can then assign such a bin a respectable completeness score, because viruses carry homologues of
some cellular genes[^checkm2]. In the marine dataset, 79 [[term:bin|bins]] had half or more of their DNA on contigs that geNomad
classified as viral[^genomad]. Their CheckM2 completeness ranged from 50.5% to 87.1% (median 61.1%), their sizes from
0.76 to 2.64 Mb, and GTDB-Tk could not classify any of them beyond "Unclassified", "Unclassified Bacteria" or
"Unclassified Archaea". Without a viral screen they would have been drawn in the game as unnamed bacteria.

A second screen uses Tiara, a deep-learning classifier that assigns contigs to eukaryotic, prokaryotic and organellar
categories from their k-mer composition[^tiara]. Ten further marine bins had half or more of their DNA on contigs
Tiara called eukaryotic; one is a 32.9 Mb bin, far larger than any prokaryote in the set. Because Tiara also calls
giant-virus contigs eukaryotic, the viral screen runs first. Neither screen removed any freshwater bin. The rule in
`tools/build_slides.py` is simple: a bin with a viral or eukaryotic fraction of at least 0.5 (`VIRAL_MAX`, `EUK_MAX`)
is left off the slides, and each slide's abundance profile is renormalized without it. The pipeline documentation
lists including high-quality eukaryote bins as their own creatures as future work, once a eukaryote-aware quality
score is available.

!!! caveat "Caveat: absent from the game is not absent from the water"
    The game shows only prokaryotic MAGs that passed quality filters (at least 50% complete and under 10%
    contaminated) and that ranked within the top 95% of their slide's abundance. Viruses, algae, protists, rare
    taxa and organisms whose genomes did not assemble well are all present in the water but missing from the game.
    The microbes on a slide are a filtered model of the community, not a census of it.

## What the game's microbes are, and are not

Each character in Manitoba Micro corresponds to one [[term:dereplication|dereplicated]] MAG: a consensus genome for a population of closely
related cells, assembled from DNA in water samples sequenced on nanopore instruments. Three
consequences follow.

First, every microbe is a population, not an individual. A MAG at 95% average nucleotide identity to its nearest
reference typically represents a species-level cluster ([[term:species cluster]]), and the cells contributing reads
may differ at a few percent of positions (Chapter 8).

Second, the phenotypes drawn on screen are inferences. Cell shape comes from lineage, through a table of phylum
templates refined at class, order, family and genus level in `tools/build_slides.py`; within the rod, coccus, vibrio,
spore and budding shapes, drawn cell length is then scaled gently with genome size, by a factor of
(genome Mb / 3.5)<sup>0.3</sup> bounded between 0.75 and 1.4. Motility, light-harvesting and other traits come from
marker genes. Neither has been checked by looking at the organism. Chapter 2 discusses how microscopists would test
these inferences.

Third, the community composition on a slide is relative, not absolute. Each slide is the mean profile of a cluster of
samples, cut to the most abundant microbes that together make up 95% of the cluster-mean relative abundance (from
length-weighted read depth), and renormalized to sum to one
(Chapter 9). The game displays a million cells per millilitre for every slide, a typical order of magnitude for lake
and coastal water, but that number is a convention, not a measurement.

## The game's microbes in numbers

A few aggregate figures, computed over the dossiers of all 939 MAGs, give a sense of what kind of sample of the
microbial world the game is.

**Phylogenetic breadth.** The freshwater MAGs fall into 16 phyla and the marine MAGs into 20. Freshwater is dominated
by Bacteroidota (113 MAGs), Pseudomonadota (75), Actinomycetota (46) and Planctomycetota (32); marine water by
Pseudomonadota (307) and Bacteroidota (179), with Actinomycetota a distant third (35). Cyanobacteriota contribute 13
freshwater MAGs but only one marine MAG, reflecting both the importance of cyanobacterial blooms in prairie lakes and
the fact that marine phytoplankton in these cold waters are mostly eukaryotic algae, which the game does not yet show.

**Novelty.** For 195 of the 335 freshwater MAGs and 266 of the 604 marine MAGs, the most specific name GTDB can offer
is a placeholder code (such as UBA955 or JBKCUI01) rather than a Latin name. These are lineages known only from
genomes; Chapter 8 explains how they are named.

**Unknown genes.** Bakta annotates a median of 73% of the predicted proteins in a freshwater MAG, and 54% in a marine
MAG, as hypothetical or of unknown function. The marine figure is lower because marine bacteria such as the
Rhodobacteraceae and Alteromonadaceae are better represented among cultured, well-studied genomes. Even so, in a
typical game microbe at least half of the genes have no known role. Every statement in this book about what a microbe
"does" rests on the minority of genes that resemble characterized proteins.

**Quality.** All MAGs on the slides are at least 50% complete with less than 10% contamination, the MIMAG threshold
for a medium-quality draft[^mimag]. Ninety-six freshwater and 271 marine MAGs reach the high-quality completeness and
contamination thresholds (more than 90% complete, less than 5% contaminated), though MIMAG's full high-quality
standard also requires rRNA and tRNA genes, which were not checked for this summary. Nine marine MAGs and one
freshwater MAG assembled as a single contig, a direct benefit of long nanopore reads (Chapter 7).

!!! curriculum "Manitoba curriculum"
    This chapter's content is spread across the whole K–12 sequence.
    **K–1:** SCI.K.E.4 and SCI.1.E.9 (characteristics that distinguish living from non-living things) frame the
    "is a virus alive?" question. Legacy 1-1-15 asks students to recognize that some information about living things
    "is not scientific in nature" (e.g., talking animals): the game's chatting microbes are a model voice built from
    genome data, and saying so explicitly meets this outcome.
    **Gr 5:** SCI.5.E.13, "cells are the basic unit of life", including "size of cell, observability only with
    microscope".
    **Gr 6:** SCI.6.C.2 (SI prefixes including *micro*) for micrometres; legacy 6-1-06 (five kingdoms including
    monerans) and 6-1-07 (living things "difficult to see with the unaided eye") are the natural place to explain why
    monerans became two domains, linked to 6-1-05 (classification "changes as new evidence comes to light").
    **Gr 8:** SCI.8.E.18 (cell theory), SCI.8.E.21 and legacy 8-1-08 (unicellular vs multicellular organisms).
    **Gr 9:** SCI.9.E.23 (life appeared "at least 3.5 billion years ago" as "single-celled organisms").
    **Gr 12 Biology:** B12-4-05, "Compare the characteristics of the domains of life. Include: Archaea
    (Archaebacteria), Bacteria (Eubacteria), and Eukarya." The 13 archaeal MAGs in the game are useful counter-examples
    to the teacher-note description of archaea as organisms of "extreme environments": all of them live in ordinary
    river water or cold seawater.

!!! try "Try it in the game"
    Open [[slide:sea-f]] (Deep Arctic Ocean) and find an archaeon: [[mag:sea-binette_228]] or one of the
    *Nitrosopumilus* relatives. Compare its card with that of a bacterium on the same slide. What does the card tell
    you about genome size and completeness, and which of its traits are measured versus inferred? Then visit
    [[slide:sea-c]] and look for [[mag:sea-binette_904]], one of the smallest genomes in the game, drawn as a tiny
    hitchhiking cell. At the highest zoom, compare its drawn size with the scale bar.

!!! think "Think about it"
    If CheckM2 can score a phage bin as 60% "complete", what does a completeness score actually measure? Consider
    what would happen to estimated community composition if the 79 viral bins had been left on the marine slides.

## Check your understanding

1. Using surface-to-volume reasoning, explain why most freshwater bacterioplankton are smaller than 1 µm, and how
   *Thiomargarita* escapes the same constraint.
2. List three biochemical differences between Bacteria and Archaea, and explain why small-subunit rRNA was a good
   molecule for discovering the domains.
3. A MAG is 1.2 Mb long and 60% complete. Estimate the size of the full genome and state two sources of uncertainty
   in your estimate.
4. Give one argument that viruses are alive and one that they are not. Why did the game's pipeline need a separate
   viral screen (geNomad) even though every bin had already passed a CheckM2 quality threshold?
5. Name two traits of a game microbe that are inferred from its lineage and two that are inferred from its genes.
   Which kind of inference do you trust more, and why?


## References

- Bowers RM, Kyrpides NC, Stepanauskas R, et al. (2017). Minimum information about a single amplified genome (MISAG) and a metagenome-assembled genome (MIMAG) of bacteria and archaea. *Nat Biotechnol* 35(8):725-731. [doi:10.1038/nbt.3893](https://doi.org/10.1038/nbt.3893)
- Brown CT, Hug LA, Thomas BC, et al. (2015). Unusual biology across a group comprising more than 15% of domain Bacteria. *Nature* 523(7559):208-11. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
- Camargo AP, Roux S, Schulz F, et al. (2024). Identification of mobile genetic elements with geNomad. *Nat Biotechnol* 42(8):1303-1312. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
- Chklovski A, Parks DH, Woodcroft BJ, et al. (2023). CheckM2: a rapid, scalable and accurate tool for assessing microbial genome quality using machine learning. *Nat Methods* 20(8):1203-1212. [doi:10.1038/s41592-023-01940-w](https://doi.org/10.1038/s41592-023-01940-w)
- Giovannoni SJ, Tripp HJ, Givan S, et al. (2005). Genome streamlining in a cosmopolitan oceanic bacterium. *Science* 309(5738):1242-1245. [doi:10.1126/science.1114057](https://doi.org/10.1126/science.1114057)
- Hug LA, Baker BJ, Anantharaman K, et al. (2016). A new view of the tree of life. *Nat Microbiol* 1:16048. [doi:10.1038/nmicrobiol.2016.48](https://doi.org/10.1038/nmicrobiol.2016.48)
- Imachi H, Nobu MK, Nakahara N, et al. (2020). Isolation of an archaeon at the prokaryote-eukaryote interface. *Nature* 577(7791):519-525. [doi:10.1038/s41586-019-1916-6](https://doi.org/10.1038/s41586-019-1916-6)
- Karlicki M, Antonowicz S, Karnkowska A (2022). Tiara: deep learning-based classification system for eukaryotic sequences. *Bioinformatics* 38(2):344-350. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
- Könneke M, Bernhard AE, de la Torre JR, et al. (2005). Isolation of an autotrophic ammonia-oxidizing marine archaeon. *Nature* 437(7058):543-6. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
- Luef B, Frischkorn KR, Wrighton KC, et al. (2015). Diverse uncultivated ultra-small bacterial cells in groundwater. *Nat Commun* 6:6372. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
- Moniruzzaman M, Weinheimer AR, Martinez-Gutierrez CA, et al. (2020). Widespread endogenization of giant viruses shapes genomes of green algae. *Nature* 588(7836):141-145. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
- Noble RT, Fuhrman JA (1998). Use of SYBR Green I for rapid epifluorescence counts of marine viruses and bacteria. *Aquat Microb Ecol* 14:113-118. [doi:10.3354/ame014113](https://doi.org/10.3354/ame014113)
- Raoult D, Audic S, Robert C, et al. (2004). The 1.2-megabase genome sequence of Mimivirus. *Science* 306(5700):1344-50. [doi:10.1126/science.1101485](https://doi.org/10.1126/science.1101485)
- Schulz F, Yutin N, Ivanova NN, et al. (2017). Giant viruses with an expanded complement of translation system components. *Science* 356(6333):82-85. [doi:10.1126/science.aal4657](https://doi.org/10.1126/science.aal4657)
- Schulz HN, Brinkhoff T, Ferdelman TG, et al. (1999). Dense populations of a giant sulfur bacterium in Namibian shelf sediments. *Science* 284(5413):493-5. [doi:10.1126/science.284.5413.493](https://doi.org/10.1126/science.284.5413.493)
- Spang A, Saw JH, Jørgensen SL, et al. (2015). Complex archaea that bridge the gap between prokaryotes and eukaryotes. *Nature* 521(7551):173-179. [doi:10.1038/nature14447](https://doi.org/10.1038/nature14447)
- Thingstad TF (2000). Elements of a theory for the mechanisms controlling abundance, diversity, and biogeochemical role of lytic bacterial viruses in aquatic systems. *Limnol Oceanogr* 45(6):1320-1328. [doi:10.4319/lo.2000.45.6.1320](https://doi.org/10.4319/lo.2000.45.6.1320)
- Volland JM, Gonzalez-Rizzo S, Gros O, et al. (2022). A centimeter-long bacterium with DNA contained in metabolically active, membrane-bound organelles. *Science* 376(6600):1453-1458. [doi:10.1126/science.abb3634](https://doi.org/10.1126/science.abb3634)
- Woese CR, Fox GE (1977). Phylogenetic structure of the prokaryotic domain: the primary kingdoms. *Proc Natl Acad Sci U S A* 74(11):5088-90. [doi:10.1073/pnas.74.11.5088](https://doi.org/10.1073/pnas.74.11.5088)
- Woese CR, Kandler O, Wheelis ML (1990). Towards a natural system of organisms: proposal for the domains Archaea, Bacteria, and Eucarya. *Proc Natl Acad Sci U S A* 87(12):4576-9. [doi:10.1073/pnas.87.12.4576](https://doi.org/10.1073/pnas.87.12.4576)

[^luef2015]: Luef et al. (2015). *Nat Commun*. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
[^schulz1999]: Schulz et al. (1999). *Science*. [doi:10.1126/science.284.5413.493](https://doi.org/10.1126/science.284.5413.493)
[^volland2022]: Volland et al. (2022). *Science*. [doi:10.1126/science.abb3634](https://doi.org/10.1126/science.abb3634)
[^giovannoni2005]: Giovannoni et al. (2005). *Science*. [doi:10.1126/science.1114057](https://doi.org/10.1126/science.1114057)
[^woesefox1977]: Woese and Fox (1977). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.74.11.5088](https://doi.org/10.1073/pnas.74.11.5088)
[^woese1990]: Woese et al. (1990). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.87.12.4576](https://doi.org/10.1073/pnas.87.12.4576)
[^spang2015]: Spang et al. (2015). *Nature*. [doi:10.1038/nature14447](https://doi.org/10.1038/nature14447)
[^imachi2020]: Imachi et al. (2020). *Nature*. [doi:10.1038/s41586-019-1916-6](https://doi.org/10.1038/s41586-019-1916-6)
[^hug2016]: Hug et al. (2016). *Nat Microbiol*. [doi:10.1038/nmicrobiol.2016.48](https://doi.org/10.1038/nmicrobiol.2016.48)
[^brown2015]: Brown et al. (2015). *Nature*. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
[^konneke2005]: Könneke et al. (2005). *Nature*. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
[^noble1998]: Noble and Fuhrman (1998). *Aquat Microb Ecol*. [doi:10.3354/ame014113](https://doi.org/10.3354/ame014113)
[^thingstad2000]: Thingstad (2000). *Limnol Oceanogr*. [doi:10.4319/lo.2000.45.6.1320](https://doi.org/10.4319/lo.2000.45.6.1320)
[^raoult2004]: Raoult et al. (2004). *Science*. [doi:10.1126/science.1101485](https://doi.org/10.1126/science.1101485)
[^schulz2017]: Schulz et al. (2017). *Science*. [doi:10.1126/science.aal4657](https://doi.org/10.1126/science.aal4657)
[^moniruzzaman2020]: Moniruzzaman et al. (2020). *Nature*. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
[^checkm2]: Chklovski et al. (2023). *Nat Methods*. [doi:10.1038/s41592-023-01940-w](https://doi.org/10.1038/s41592-023-01940-w)
[^genomad]: Camargo et al. (2024). *Nat Biotechnol*. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
[^tiara]: Karlicki et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
[^mimag]: Bowers et al. (2017). *Nat Biotechnol*. [doi:10.1038/nbt.3893](https://doi.org/10.1038/nbt.3893)
