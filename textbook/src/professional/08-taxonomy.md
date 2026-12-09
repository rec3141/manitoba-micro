---
title: Naming the unnamed
chapter: 8
curriculum: [SCI.3.E.14, SCI.6.E.14, 6-1-05, 6-1-06, B12-4-02, B12-4-03, B12-4-04, B12-4-05]
---

# Naming the unnamed

Open the card of a typical Manitoba Micro microbe and you will find a name such as *Fontibacterium temperatum*, or "OLB9", or "JBKCUI01 sp903858115", or nothing below the phylum at all. Those names are not errors or game shorthand. They show the state of prokaryotic [[term:taxonomy]] in the genomic era: most of the microbes that dominate Manitoba's lakes and Hudson Bay are known only as genomes, and the classification system that names them was rebuilt from those genomes within the last decade. This chapter explains how the names are made, what the ranks mean, why so many are codes, and how to read the classifications on the game's 939 on-slide MAGs without over-reading them.

## Ranks and the three domains

Prokaryotes are classified in the familiar Linnaean hierarchy: domain, phylum, class, order, family, genus and species. Above it sits the three-[[term:domain]] framework, Bacteria, Archaea and Eukarya, which came from comparative sequencing of the small-subunit ribosomal RNA. Woese and Fox showed in 1977 that ribosomal RNA catalogues split the prokaryotes into two "primary kingdoms" as different from each other as either is from eukaryotes[^woesefox1977]. In 1990 Woese, Kandler and Wheelis formalized them as domains[^woese1990]. Later genome-scale phylogenies placed the eukaryotes inside, or as sister to, an archaeal lineage (the Asgard archaea). The best evidence is from metagenome-assembled genomes[^spang2015] and from the cultivation of one such archaeon after more than a decade of enrichment[^imachi2020]. For practical classification of the game's microbes, the two prokaryotic domains are what matter.

On the slides, Bacteria dominate overwhelmingly: 332 of 335 freshwater MAGs and 594 of 604 marine MAGs. The thirteen archaea are ecologically telling. The three freshwater archaea are all Nitrososphaeraceae (phylum Thermoproteota), the ammonia-oxidizing archaea. One of them, [[mag:dastool-semibin_449]], carries the genome evidence for ammonia oxidation that earns the game's nitrifier chip. Ammonia-oxidizing archaea were first isolated as *Nitrosopumilus maritimus* in 2005[^konneke2005]. The marine archaea include three Nitrosopumilaceae (*Nitrosopumilus* and *Nitrosopelagicus*) and seven Thermoplasmatota, mostly Marine Group II (order Poseidoniales). Most of these come from the deep Arctic slide, such as [[mag:sea-binette_228]], a 96%-complete genome in only six contigs.

!!! fact "Did you know?"
    Phylum names on the game's cards end in *-ota* (Pseudomonadota, Bacteroidota, Actinomycetota, Cyanobacteriota). These rank-standardized names replaced the older Proteobacteria, Bacteroidetes, Actinobacteria and Cyanobacteria after phylum was brought formally under the prokaryotic nomenclature code in 2021. GTDB adopted the new forms, so they appear on every card even where textbooks still use the old ones.

## From 16S to whole genomes

For three decades the [[term:16S rRNA gene]] was the workhorse of microbial taxonomy and ecology. It is universal, functionally constant, and contains both conserved and variable regions. Cloning and sequencing 16S genes directly from seawater revealed that the most abundant bacterioplankton were lineages nobody had cultured. The SAR11 clade, first seen in Sargasso Sea clone libraries in 1990[^giovannoni1990], was later shown to account for roughly a third of surface ocean cells[^morris2002] and was eventually brought into culture[^rappe2002]. Fluorescently labelled rRNA probes ("phylogenetic stains") made it possible to count such lineages under the microscope[^delong1989].

The 16S gene also has well-known limits. Its resolution is poor at the genus and species level. In planktonic *Polynucleobacter*, strains sharing ≥ 99% 16S identity proved to be ecologically isolated, distinct species with different habitat-specific gene content[^hahn2016]. The gene's copy number varies between genomes, which biases abundance estimates. And the gene is often missing from MAGs, because the near-identical copies of multicopy rRNA operons assemble poorly. [[term:phylogeny|Phylogenies]] built from concatenated alignments of many conserved single-copy proteins avoid most of these problems. Such phylogenies, populated largely with MAGs, revealed that a large fraction of bacterial diversity lies in lineages with no cultured member[^hug2016].

## GTDB: a taxonomy built from genomes

The Genome Taxonomy Database (GTDB) is the classification used throughout the game. GTDB infers a reference tree from 120 bacterial (or 53 archaeal) concatenated single-copy marker proteins across hundreds of thousands of genomes, including MAGs and single-cell genomes. It then normalizes rank depth using [[term:relative evolutionary divergence]] (RED), so that a family in one phylum spans roughly the same evolutionary distance as a family in another[^gtdb2018]. Groups that were not [[term:monophyletic]] in the tree were split or reassigned. The original release reclassified a large share of genomes relative to the NCBI taxonomy, and GTDB has since expanded its census to many more genomes and species with each release[^gtdb2022].

New genomes are classified with GTDB-Tk. It places each genome into the reference tree from its marker genes, assigns ranks from the placement and RED values, and assigns a species when the genome's [[term:average nucleotide identity]] (ANI) to a species representative exceeds that species' circumscription radius (typically 95%)[^gtdbtk2]. The game uses the full GTDB lineage string produced for each MAG, from `d__` to `s__`, as the basis of its names and of the 🧩 taxonomy map.

### A worked example

Consider [[mag:dastool-lorbin_072]], a 6.73 Mb planctomycete from the Manitoba Lakes slide, 99.99% complete with 3.32% contamination in 77 contigs. GTDB-Tk assigned this MAG to "JBKCUI01 sp903858115", a placeholder species in a placeholder genus of the family Pirellulaceae (order Pirellulales, class Planctomycetia, phylum Planctomycetota). The procedure behind such an assignment is the one described above: marker proteins are identified and aligned, the genome is placed in the reference tree, ranks follow from the placement, and a species is assigned only if ANI to a species representative exceeds that species' radius. The dossier, however, records only the result, one string: `d__Bacteria;p__Planctomycetota;c__Planctomycetia;o__Pirellulales;f__Pirellulaceae;g__JBKCUI01;s__JBKCUI01 sp903858115`. To report how many markers were recovered, how well supported the placement was, or the ANI and alignment fraction behind the species call, you would have to inspect GTDB-Tk's own output files, which the game's tables do not keep. The game parses the string into the card's name, the 🧩 taxonomy map and the cartoon. In general, a fragmented, half-complete genome goes through the same steps with fewer markers, so its placement is less certain and its species assignment more likely to fail.

## Species as genomic clusters

What is a bacterial species? Prokaryotes reproduce asexually and exchange genes horizontally, so the biological species concept does not apply cleanly. Genome comparisons gave a pragmatic answer. Konstantinidis and Tiedje showed that ANI values near 94–96% correspond to the traditional DNA–DNA hybridization species boundary[^kt2005]. An analysis of about 90,000 genomes then found a clear gap in the distribution of pairwise ANI values around 95%, suggesting genuine discontinuities in sequence space[^jain2018]. Fast approximate methods such as skani make ANI practical even for fragmented, incomplete MAGs[^skani].

This gives three outcomes for a MAG's species field, all visible in the game:

- **A Latin binomial**, when the genome falls within a GTDB species that has a validly or effectively published name. Examples are [[mag:dastool-vamb_534]] (*Planktothrix agardhii*), [[mag:sea-binette_514]] (*Pseudoalteromonas arctica*), and two genomes that dominate freshwater slides, [[mag:dastool-maxbin_001]] (*Fontibacterium temperatum*, of the freshwater SAR11 lineage) and [[mag:dastool-semibin_040]] (*Acidiparvus lacustris*, Holophagaceae).
- **A placeholder species**, when the genome falls within a GTDB species cluster that has no published name. These clusters are named after the accession of their representative genome, so "*Microcystis* sp002282935" means the species cluster represented by assembly GCA_002282935. An example is [[mag:dastool-lorbin_072]], "JBKCUI01 sp903858115": a placeholder species in a placeholder genus.
- **An empty species field (`s__`)**, when the MAG received no species assignment. Some of these may represent species with no reference genome, but incomplete sequence or an inadequate alignment to the nearest reference can also prevent assignment.

Across the 939 on-slide MAGs, only 64 (24 freshwater, 40 marine; 7%) have a Latin species binomial. Another 413 (143 and 270) belong to placeholder species. The remaining 462 (168 freshwater, 294 marine; 49%) received no species assignment in this run. Some may represent previously unrepresented species; incomplete sequence or inadequate alignment can also prevent assignment, and the game's tables do not record which applies to each MAG.

!!! think "Think about it"
    B12-4-02 asks students to explain "why it is difficult to determine a definition of species". Using the 95% ANI boundary, the *Polynucleobacter* results described above and the fact that a MAG is a consensus of many cells, construct an argument for and against treating a MAG with an empty species field as "a new species".

## Why so many code names?

Placeholder names extend above species. GTDB gives every monophyletic group at every rank a name. Where no published name exists, it uses an alphanumeric [[term:placeholder name]], typically derived from a genome accession or from the study that produced the genome (UBA, for instance, comes from the "Uncultivated Bacteria and Archaea" genomes of a large MAG survey[^parks2017]). Alphabetic suffixes such as `_A`, `_B`, `_D` mark groups that were split because the name-bearing taxon was not monophyletic. Examples on the slides include the order Flavobacteriales_D of [[mag:dastool-comebin_004]] (genus M2408) and the phyla Bdellovibrionota_B and _C of several predatory bacteria in Lake Winnipeg.

We counted, for each rank, the MAGs whose name at that rank is a placeholder or blank. The pattern is steep. Almost every MAG has a published phylum name (only 5 of 939 lack one). About 2% lack a published class name, about 10% an order name and about 19% a family name. Half (473 of 939, 50%) are in a genus with only a code name or no name. And 93% lack a Latin species name. In practical terms, the game's microbes are well located on the tree of life but mostly unnamed at the ranks people use in conversation. The game handles this honestly: a microbe whose genus is a code is shown with that code in quotation marks (for example "OLB9" for [[mag:dastool-metabat_6681]], the most abundant microbe on the Prairie Bloom Lakes slide), and gets a nickname for play.

![The proportion of on-slide MAGs lacking a published name at each GTDB rank](figures/professional-08-unnamed-ranks.svg)

!!! caveat "Caveat: placeholder names are provisional and change between releases"
    GTDB placeholder names are not stable identifiers. Each release can rename a placeholder when a name is validly published (often through SeqCode), merge or split genera when new genomes change the tree, or move a species cluster when its representative changes. Suffixes such as `_A` can disappear or change letter. When you report or compare classifications from these data, always record the GTDB release used to produce them. The game's tables store the lineage string but not the release, so re-run GTDB-Tk on the genomes if you need a classification against a current release (Chapter 12). Names on cards are a snapshot, not a permanent label.

## Naming the uncultured: Candidatus and SeqCode

Under the International Code of Nomenclature of Prokaryotes (ICNP), an ordinary species name is validly published only with a [[term:type strain]] deposited in two culture collections in different countries. Almost none of the organisms in this game qualify. Two routes exist for uncultured organisms. *Candidatus* names have long been used for well-characterized uncultured taxa, and the ICNP now provides rules for the *pro-valid* publication of *Candidatus* names[^oren2025]. Separately, since 2022 the SeqCode allows a qualifying genome sequence to serve as the nomenclatural type, so that names can be validly published for MAGs and single-cell genomes under that code[^seqcode]. As more environmental genomes receive SeqCode names, the share of code names in the game's GTDB lineages will fall. The organisms will not change; only their labels will catch up.

## A tree dominated by the uncultured

Genome-resolved metagenomics changed the shape of the tree, not just its labels. MAGs from an aquifer revealed the [[term:Candidate Phyla Radiation]] (CPR, now GTDB's Patescibacteriota). This is a vast group of bacteria with small genomes, reduced metabolism and often unusual ribosomes, estimated to comprise more than 15% of bacterial diversity[^brown2015]. Ultra-small cells of this group were imaged by cryo-electron tomography[^luef2015]. Twenty-three Patescibacteriota appear on the slides (12 freshwater, 11 marine). Their genomes are among the smallest in the game, with a median of 0.83 Mb (range 0.61–1.61 Mb). The most complete is [[mag:sea-binette_904]] in the genus *Minusculum* (class Minisyncoccia), a single 639 kb contig. Most CPR bacteria are thought to depend on host cells for nutrients they cannot make. The game's microbes cannot show that, because it is inferred from what the genomes lack, which (Chapter 7) is always weaker evidence.

At the far end of novelty, three marine MAGs were classified by GTDB-Tk only to domain Bacteria, with no phylum: [[mag:sea-binette_712]], [[mag:sea-binette_868]] and [[mag:sea-binette_918]]. They are low-quality bins (51–56% complete, 6.5–9.4% contamination, 388–965 contigs, N50 about 4 kb), and 78–83% of their predicted proteins have no known function. Their chat files take the honest line: failure to classify may mean a genuinely novel lineage, or a bin mixed from more than one organism, and the data cannot yet distinguish the two.

!!! caveat "Caveat: an unclassified bin is not automatically a new phylum"
    A MAG may fail classification because it is novel, because it is too fragmented to carry enough marker genes, or because contamination places markers from different organisms in conflicting parts of the tree. In this project, 79 marine bins that GTDB-Tk could not classify turned out to be mostly viral DNA and were removed by the geNomad screen (Chapter 7). Treat "Unclassified" as a prompt for closer inspection, not as a discovery.

## What a name predicts, and what it does not

A taxonomic name is a hypothesis about shared ancestry. It predicts traits only to the extent that those traits are conserved along the tree, and microbial traits differ greatly in how deeply they are conserved. Complex, multi-gene systems that are rarely transferred, such as oxygenic photosynthesis, the gliding machinery of the Bacteroidota, or the ammonia-oxidizing physiology of the Nitrososphaeria, map well onto lineages. In the game's data, 113 of the 117 Flavobacteriaceae MAGs carry enough gliding-motility genes to earn the glider chip. Simple systems that can be acquired in a single horizontal transfer behave very differently. A proteorhodopsin photosystem needs only the opsin gene and a handful of retinal-synthesis genes, and expressing that small cassette in *Escherichia coli* was enough to confer light-driven photophosphorylation[^martinez2007]. Rhodopsin genes are accordingly scattered across the tree. The 247 on-slide MAGs with a rhodopsin pump belong to ten different phyla, and within the Flavobacteriaceae only 63 of 117 MAGs carry one.

This matters for reading the game. A microbe's cartoon shape and default movement are drawn from lineage, because cell shape is not reliably predictable from genes alone. Its trait chips, however, are drawn from its own genome, because many ecologically important traits cannot be predicted from a name. Where the two disagree, the genome wins: a lineage expected to swim is drawn drifting if its MAG lacks flagellar genes. Even that rule inherits the incompleteness caveat of Chapter 7, since a missing gene in a 70%-complete genome is weak evidence. For code-named genera with no cultured relatives, the lineage-based cartoon is a best guess and the chat dossier says so.

## Taxonomy in the game

The game uses taxonomy in three places. First, **names and nicknames**: the card shows the GTDB genus (in quotation marks if it is a code), and the microbe's chat persona states its full lineage with the source of each claim. Second, **cartoons**: default morphology and motility come from lineage rules in `tools/build_slides.py`. For example, filamentous cyanobacterial families are drawn as threads and Phycisphaerae as cocci, and these defaults are then corrected by gene evidence such as flagellar or gliding-motility genes (Chapter 3). Lineage-based morphology is an inference from relatives, and for code-named genera it is a guess. Third, the **🧩 taxonomy map** sorts the microbes on the current slide into nested boxes by their GTDB lineage, sized by abundance. It is a treemap of the slide's community composition at each rank, and it makes the dominance of a few phyla visible at a glance.

!!! try "Try it in the game"
    On the [[slide:group-b]] slide, press 🧩 to open the taxonomy map. Which phylum takes up most of the area? Find the boxes for *Fontibacterium* and for the acI Actinobacteria (family Nanopelagicaceae). Then switch to [[slide:sea-e]] and compare: how many boxes are labelled with code names rather than Latin names? Tap a microbe whose genus is a code and read how its chat persona explains its name.

!!! curriculum "Manitoba curriculum"
    **Grade 3 (SCI.3.E.14):** "classification systems help science make sense of the large diversity of life on Earth". Sorting game microbes by shape and colour, then by the 🧩 map, shows two kinds of classification. **Kindergarten (legacy K-1-04):** sort and classify "using their own classification system". **Grade 6 (SCI.6.E.14):** organisms "are systematically categorized by scientists. Include the following: physical traits, taxonomy, dichotomous key". **Legacy 6-1-05:** a common classification system "changes as new evidence comes to light". GTDB's renaming of phyla and its placeholder names are a live example. **Legacy 6-1-06:** the five kingdoms including monerans. Their replacement by Bacteria and Archaea is the same story. **Grade 12 Biology:** B12-4-02 (why species are hard to define), B12-4-03 ("the dynamic nature of classification"), B12-4-04 (evidence used to classify organisms, including "DNA analysis") and B12-4-05 ("Compare the characteristics of the domains of life. Include: Archaea (Archaebacteria), Bacteria (Eubacteria), and Eukarya"). The lake and ocean archaea in the game are ammonia oxidizers and marine plankton, which helps correct the idea that archaea live only "in extreme environments". **Interdisciplinary Topics 40S, GLO A3:** revolutionary change in a discipline, here the discovery of the Archaea.

## Check your understanding

1. Distinguish a MAG whose species field reads "*Microcystis* sp002282935" from one whose species field is empty. What does each say about the genome's relationship to the GTDB reference database?
2. Why is the 16S rRNA gene often missing from MAGs, and why does that matter for linking MAGs to older amplicon surveys?
3. What does relative evolutionary divergence normalize, and why might a group's rank change when it is applied?
4. Using the counts in this chapter, describe how naming "drops off" from phylum to species among the game's microbes, and suggest two reasons for that pattern.
5. A collaborator proposes describing [[mag:sea-binette_918]] as a new phylum. List the checks you would ask for first.

## References

- Brown CT, Hug LA, Thomas BC, et al. (2015). Unusual biology across a group comprising more than 15% of domain Bacteria. *Nature* 523(7559):208-211. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
- Chaumeil PA, Mussig AJ, Hugenholtz P, et al. (2022). GTDB-Tk v2: memory friendly classification with the genome taxonomy database. *Bioinformatics* 38(23):5315-5316. [doi:10.1093/bioinformatics/btac672](https://doi.org/10.1093/bioinformatics/btac672)
- DeLong EF, Wickham GS, Pace NR (1989). Phylogenetic stains: ribosomal RNA-based probes for the identification of single cells. *Science* 243(4896):1360-1363. [doi:10.1126/science.2466341](https://doi.org/10.1126/science.2466341)
- Giovannoni SJ, Britschgi TB, Moyer CL, et al. (1990). Genetic diversity in Sargasso Sea bacterioplankton. *Nature* 345(6270):60-63. [doi:10.1038/345060a0](https://doi.org/10.1038/345060a0)
- Hahn MW, Jezberová J, Koll U, et al. (2016). Complete ecological isolation and cryptic diversity in Polynucleobacter bacteria not resolved by 16S rRNA gene sequences. *ISME J* 10(7):1642-1655. [doi:10.1038/ismej.2015.237](https://doi.org/10.1038/ismej.2015.237)
- Hedlund BP, Chuvochina M, Hugenholtz P, et al. (2022). SeqCode: a nomenclatural code for prokaryotes described from sequence data. *Nat Microbiol* 7(10):1702-1708. [doi:10.1038/s41564-022-01214-9](https://doi.org/10.1038/s41564-022-01214-9)
- Hug LA, Baker BJ, Anantharaman K, et al. (2016). A new view of the tree of life. *Nat Microbiol* 1:16048. [doi:10.1038/nmicrobiol.2016.48](https://doi.org/10.1038/nmicrobiol.2016.48)
- Imachi H, Nobu MK, Nakahara N, et al. (2020). Isolation of an archaeon at the prokaryote-eukaryote interface. *Nature* 577(7791):519-525. [doi:10.1038/s41586-019-1916-6](https://doi.org/10.1038/s41586-019-1916-6)
- Jain C, Rodriguez-R LM, Phillippy AM, et al. (2018). High throughput ANI analysis of 90K prokaryotic genomes reveals clear species boundaries. *Nat Commun* 9(1):5114. [doi:10.1038/s41467-018-07641-9](https://doi.org/10.1038/s41467-018-07641-9)
- Könneke M, Bernhard AE, de la Torre JR, et al. (2005). Isolation of an autotrophic ammonia-oxidizing marine archaeon. *Nature* 437(7058):543-546. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
- Konstantinidis KT, Tiedje JM (2005). Genomic insights that advance the species definition for prokaryotes. *Proc Natl Acad Sci U S A* 102(7):2567-2572. [doi:10.1073/pnas.0409727102](https://doi.org/10.1073/pnas.0409727102)
- Luef B, Frischkorn KR, Wrighton KC, et al. (2015). Diverse uncultivated ultra-small bacterial cells in groundwater. *Nat Commun* 6:6372. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
- Martinez A, Bradley AS, Waldbauer JR, et al. (2007). Proteorhodopsin photosystem gene expression enables photophosphorylation in a heterologous host. *Proc Natl Acad Sci U S A* 104(13):5590-5595. [doi:10.1073/pnas.0611470104](https://doi.org/10.1073/pnas.0611470104)
- Morris RM, Rappé MS, Connon SA, et al. (2002). SAR11 clade dominates ocean surface bacterioplankton communities. *Nature* 420(6917):806-810. [doi:10.1038/nature01240](https://doi.org/10.1038/nature01240)
- Oren A (2025). Addition of Section 10, Rules 66-73 for further integration of Candidatus names into the International Code of Nomenclature of Prokaryotes. *Int J Syst Evol Microbiol* 75(1):006638. [doi:10.1099/ijsem.0.006638](https://doi.org/10.1099/ijsem.0.006638)
- Parks DH, Rinke C, Chuvochina M, et al. (2017). Recovery of nearly 8,000 metagenome-assembled genomes substantially expands the tree of life. *Nat Microbiol* 2(11):1533-1542. [doi:10.1038/s41564-017-0012-7](https://doi.org/10.1038/s41564-017-0012-7)
- Parks DH, Chuvochina M, Waite DW, et al. (2018). A standardized bacterial taxonomy based on genome phylogeny substantially revises the tree of life. *Nat Biotechnol* 36(10):996-1004. [doi:10.1038/nbt.4229](https://doi.org/10.1038/nbt.4229)
- Parks DH, Chuvochina M, Rinke C, et al. (2022). GTDB: an ongoing census of bacterial and archaeal diversity through a phylogenetically consistent, rank normalized and complete genome-based taxonomy. *Nucleic Acids Res* 50(D1):D785-D794. [doi:10.1093/nar/gkab776](https://doi.org/10.1093/nar/gkab776)
- Rappé MS, Connon SA, Vergin KL, et al. (2002). Cultivation of the ubiquitous SAR11 marine bacterioplankton clade. *Nature* 418(6898):630-633. [doi:10.1038/nature00917](https://doi.org/10.1038/nature00917)
- Shaw J, Yu YW (2023). Fast and robust metagenomic sequence comparison through sparse chaining with skani. *Nat Methods* 20(11):1661-1665. [doi:10.1038/s41592-023-02018-3](https://doi.org/10.1038/s41592-023-02018-3)
- Spang A, Saw JH, Jørgensen SL, et al. (2015). Complex archaea that bridge the gap between prokaryotes and eukaryotes. *Nature* 521(7551):173-179. [doi:10.1038/nature14447](https://doi.org/10.1038/nature14447)
- Woese CR, Fox GE (1977). Phylogenetic structure of the prokaryotic domain: the primary kingdoms. *Proc Natl Acad Sci U S A* 74(11):5088-5090. [doi:10.1073/pnas.74.11.5088](https://doi.org/10.1073/pnas.74.11.5088)
- Woese CR, Kandler O, Wheelis ML (1990). Towards a natural system of organisms: proposal for the domains Archaea, Bacteria, and Eucarya. *Proc Natl Acad Sci U S A* 87(12):4576-4579. [doi:10.1073/pnas.87.12.4576](https://doi.org/10.1073/pnas.87.12.4576)

[^woesefox1977]: Woese and Fox (1977). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.74.11.5088](https://doi.org/10.1073/pnas.74.11.5088)
[^woese1990]: Woese et al. (1990). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.87.12.4576](https://doi.org/10.1073/pnas.87.12.4576)
[^spang2015]: Spang et al. (2015). *Nature*. [doi:10.1038/nature14447](https://doi.org/10.1038/nature14447)
[^imachi2020]: Imachi et al. (2020). *Nature*. [doi:10.1038/s41586-019-1916-6](https://doi.org/10.1038/s41586-019-1916-6)
[^konneke2005]: Könneke et al. (2005). *Nature*. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
[^giovannoni1990]: Giovannoni et al. (1990). *Nature*. [doi:10.1038/345060a0](https://doi.org/10.1038/345060a0)
[^morris2002]: Morris et al. (2002). *Nature*. [doi:10.1038/nature01240](https://doi.org/10.1038/nature01240)
[^rappe2002]: Rappé et al. (2002). *Nature*. [doi:10.1038/nature00917](https://doi.org/10.1038/nature00917)
[^delong1989]: DeLong et al. (1989). *Science*. [doi:10.1126/science.2466341](https://doi.org/10.1126/science.2466341)
[^hahn2016]: Hahn et al. (2016). *ISME J*. [doi:10.1038/ismej.2015.237](https://doi.org/10.1038/ismej.2015.237)
[^hug2016]: Hug et al. (2016). *Nat Microbiol*. [doi:10.1038/nmicrobiol.2016.48](https://doi.org/10.1038/nmicrobiol.2016.48)
[^gtdb2018]: Parks et al. (2018). *Nat Biotechnol*. [doi:10.1038/nbt.4229](https://doi.org/10.1038/nbt.4229)
[^gtdb2022]: Parks et al. (2022). *Nucleic Acids Res*. [doi:10.1093/nar/gkab776](https://doi.org/10.1093/nar/gkab776)
[^gtdbtk2]: Chaumeil et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btac672](https://doi.org/10.1093/bioinformatics/btac672)
[^kt2005]: Konstantinidis and Tiedje (2005). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.0409727102](https://doi.org/10.1073/pnas.0409727102)
[^jain2018]: Jain et al. (2018). *Nat Commun*. [doi:10.1038/s41467-018-07641-9](https://doi.org/10.1038/s41467-018-07641-9)
[^skani]: Shaw and Yu (2023). *Nat Methods*. [doi:10.1038/s41592-023-02018-3](https://doi.org/10.1038/s41592-023-02018-3)
[^parks2017]: Parks et al. (2017). *Nat Microbiol*. [doi:10.1038/s41564-017-0012-7](https://doi.org/10.1038/s41564-017-0012-7)
[^seqcode]: Hedlund et al. (2022). *Nat Microbiol*. [doi:10.1038/s41564-022-01214-9](https://doi.org/10.1038/s41564-022-01214-9)
[^brown2015]: Brown et al. (2015). *Nature*. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
[^luef2015]: Luef et al. (2015). *Nat Commun*. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
[^martinez2007]: Martinez et al. (2007). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.0611470104](https://doi.org/10.1073/pnas.0611470104)
[^oren2025]: Oren (2025). *Int J Syst Evol Microbiol*. [doi:10.1099/ijsem.0.006638](https://doi.org/10.1099/ijsem.0.006638)
