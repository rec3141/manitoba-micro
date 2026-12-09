---
title: From water to genomes
chapter: 7
curriculum: [SCI.9.E.21, S1-1-13, S1-1-16, B12-2-01, B12-4-04, B12-5-03, SCI.10.D.2]
---

# From water to genomes

Every microbe in Manitoba Micro is a genome before it is a cartoon. None of the 939 organisms on the game's twelve slides was grown in a flask for the purpose; each was reconstructed computationally from DNA extracted from samples of water, ice or brine, sequenced on Oxford Nanopore instruments, assembled, sorted into genome bins, screened, annotated and only then drawn. This chapter walks through that path as a worked example of genome-resolved [[term:metagenomics]], with emphasis on what each step can and cannot tell you. Chapter 12 lists the pipeline step by step and explains how to reuse the data; here the aim is conceptual: why the steps exist, what the quality numbers mean, and where the traps are.

## DNA, genes and genomes in a sample of water

A prokaryotic genome is, to a first approximation, a single circular chromosome of 0.5 to 10 Mb, densely packed with protein-coding genes (roughly one gene per kilobase, with short intergenic spacers), a few ribosomal RNA operons and some tens of tRNA genes, often accompanied by plasmids and integrated viruses. The game's genomes span that whole range. The smallest on any slide is a 0.50 Mb, 54%-complete SAR11-clade bin from the marine dataset; the largest is a 9.24 Mb planctomycete. Across the 939 on-slide genomes the median size is 2.68 Mb in fresh water and 2.86 Mb in the marine set, and the median number of predicted proteins is about 2,900 and 2,800 respectively.

A water sample contains thousands of such genomes at once, at abundances spanning four or five orders of magnitude, plus viruses, plasmids and fragments of eukaryotic DNA. Shotgun sequencing of the extracted DNA does not separate them. The resulting [[term:metagenome]] is a bag of reads in which the identity of each read's source cell has been lost. The central problem of genome-resolved metagenomics is putting the reads back into organisms, and its central product is the [[term:metagenome-assembled genome]] (MAG). The approach was first demonstrated on a low-diversity acid mine drainage biofilm, where two near-complete genomes were recovered directly from environmental sequence[^tyson2004]; it scaled to thousands of genomes from aquifers[^anantharaman2016], the global ocean[^tully2018] and public metagenomes generally[^parks2017][^nayfach2021]. Most of the known diversity of Bacteria and Archaea is now represented by MAGs rather than by cultured isolates.

!!! fact "Did you know?"
    The 939 genomes on the slides encode about 2.8 million predicted proteins between them (about 1.03 million freshwater and 1.77 million marine). In the median freshwater MAG, 73% of predicted proteins are annotated only as hypothetical or of unknown function; in the marine set the median is 54%.

## Sampling and sequencing

Samples came from five broad sources (Chapter 9): Lake Winnipeg and other Manitoba lakes, rivers in Winnipeg, prairie lakes with cyanobacterial blooms, Hudson Bay at Churchill (including the outdoor sea-ice tanks of the Churchill Marine Observatory, where controlled oil releases were studied under ice), and a 2025 High Arctic cruise. The pipeline documentation used for this book begins at the sequence data and does not describe field collection. In aquatic metagenomics, cells are usually concentrated on filters before DNA is extracted, and the resulting genomes describe whatever the collection retained: free-living bacterioplankton, particle-attached cells and fragments of larger organisms.

The DNA was sequenced with Oxford Nanopore long reads. Nanopore sequencing reads single DNA molecules as they pass through a protein pore, producing reads typically several to tens of kilobases long. Historically the per-read error rate was high enough that metagenome assemblies needed short-read polishing: Moss and colleagues closed bacterial genomes from stool microbiomes using long-read assemblies polished with short reads[^moss2020]. Recent chemistries (R10.4 pores and improved basecalling) produce reads accurate enough that Sereika and colleagues assembled near-finished bacterial genomes from nanopore-only metagenomes, without short-read or reference polishing[^sereika2022]. The practical payoff is contiguity: a read longer than a repeat (an rRNA operon, a transposase, a duplicated gene) can span it, so the assembler need not break the genome there.

## Assembly: from reads to contigs

[[term:assembly|Assembly]] reconstructs longer sequences ([[term:contig|contigs]]) from overlapping reads. Both game datasets were built by **co-assembly**: reads from all samples of a dataset were pooled and assembled together with Flye, a long-read assembler that builds a repeat graph from approximate overlaps and resolves paths through it[^flye]. (The datasets are labelled "freshwater-coassembly-flye-nanoraw" and "marine-coassembly-flye" in the pipeline's records.) Co-assembly maximizes depth for rare organisms, since an organism at 0.1% in each of 100 samples contributes as many reads as one at 10% in one sample. Its cost is that closely related strains from different samples are collapsed into a consensus, and that the assembly graph becomes tangled where strains differ.

Assembly quality is summarized by contig counts and by **N50**, the contig length such that half the assembled bases lie in contigs at least that long. For the on-slide MAGs, the median number of contigs per genome is 59 in the freshwater set and 37.5 in the marine set, with median N50 values of about 92 kb and 110 kb. Thirty-nine MAGs have an N50 above 1 Mb, and ten are a single contig: one freshwater genome and nine marine ones. One of the most striking is [[mag:sea-binette_904]], a member of the Patescibacteriota in the genus *Minusculum*: 639,056 bp in one contig, 43% GC, with CheckM2 estimating 99% completeness and 0.3% contamination. At the other end of the size range, [[mag:sea-binette_087]] (Myxococcota, genus NORP324) is 8.36 Mb in just three contigs, with an N50 of 5.4 Mb. A single contig is not automatically a closed circular chromosome; circularity has to be shown from the assembly graph, which the game's tables do not record.

## Coverage: reads mapped back to contigs

After assembly, the reads of each sample are aligned back to the contigs and a per-sample [[term:coverage]] (depth) is computed. The pipeline runbook (`docs/PIPELINE.md`) records the result, a per-contig depth table built from one sorted alignment file per sample, but does not name the aligner; minimap2 is the usual choice for long reads[^minimap2]. For each representative MAG the pipeline records a **length-weighted mean depth** per sample (`mag_depths.tsv`, Chapter 12). Depth plays two roles. Before binning it is a signal for grouping contigs: contigs from one genome rise and fall together across samples. After binning it is the abundance estimate that drives the slides: the relative abundance of a MAG in a sample is its depth divided by the summed depth of all MAGs in that sample, which assumes one genome copy per cell.

## Binning: from contigs to genomes

[[term:binning|Binning]] assigns contigs to putative genomes. Two kinds of evidence are combined. **Sequence composition** (GC content and especially [[term:tetranucleotide frequency]], the frequencies of four-base words: there are 256 oriented words, which collapse to 136 canonical classes when each word is pooled with its reverse complement, 16 of them being their own reverse complements) is a genome-wide signature that differs between lineages. **Differential coverage** across samples is usually the stronger signal when many samples are available. Different algorithms weigh these signals differently, so the project ran several binners on each co-assembly and then reconciled their output. The binner is visible in every MAG identifier: `metabat` (MetaBAT 2, adaptive composition-and-coverage clustering[^metabat2]), `maxbin` (MaxBin 2, expectation-maximization on marker genes and abundance[^maxbin2]), `vamb` (variational autoencoders[^vamb]), `semibin` (semi-supervised siamese networks[^semibin]), `comebin` (contrastive multi-view representation learning[^comebin]) and `lorbin` (a binner designed for long-read metagenomes[^lorbin]).

### Refinement and dereplication

Each binner produces a different, partly overlapping set of bins. [[term:bin refinement|Bin-refinement]] tools score candidate bins by their single-copy marker genes and choose a non-redundant best set. The freshwater MAGs were refined with DAS Tool[^dastool], hence ids such as `dastool-comebin_004`. The marine MAGs combine winners from Binette[^binette] (`sea-binette_…`), MAGScoT[^magscot] (`sea-magscot_…`) and DAS Tool (`sea-dastool-…`). The bins were then [[term:dereplication|dereplicated]] so that each genome cluster is represented by one MAG. The resulting representatives number 490 in fresh water and 821 in the marine set.

On the slides, the freshwater MAGs come from COMEBin (188), LORBIN (59), MetaBAT 2 (53), VAMB (17), SemiBin (14) and MaxBin 2 (4), all via DAS Tool. The marine MAGs are mostly Binette winners (486), followed by MAGScoT (46) and DAS Tool picks of COMEBin (27), LORBIN (16), MetaBAT 2 (16), VAMB (8), SemiBin (4) and MaxBin 2 (1). That spread is itself a lesson: no single binner recovered most of the community, which is why ensemble refinement is now standard practice.

![From filter to slide: the steps that turn a water sample into the game's microbes](figures/professional-07-pipeline.svg)

## Quality: completeness, contamination and the MIMAG standard

How good is a bin? The established approach estimates [[term:completeness]] and [[term:contamination]] from lineage-specific sets of single-copy marker genes, genes expected once per genome. If 92 of 100 expected markers are found, the bin is about 92% complete; if markers appear in extra copies, the excess is scored as contamination. CheckM introduced this lineage-specific approach[^checkm1]. CheckM2, used here, instead trains machine-learning models on the presence of KEGG-annotated functions across many reference genomes, including simulated incomplete ones. This makes it more accurate for lineages with few close references and for reduced genomes[^checkm2].

The MIMAG reporting standard defines a **high-quality draft** as more than 90% complete with less than 5% contamination, plus the 5S, 16S and 23S rRNA genes and tRNA genes for at least 18 of the 20 standard amino acids. A **medium-quality draft** is at least 50% complete with less than 10% contamination[^mimag]. The representative MAGs used by the game all meet the medium-quality completeness and contamination thresholds. The freshwater representatives range from 50.03% to 100% complete with at most 9.91% contamination, and the marine ones from 50.15% to 100% with at most 9.99%. The rRNA and tRNA criteria were not part of the filter. Bakta predicts rRNA and tRNA genes, but those counts are not in the game's tables, and the runbook does not say whether dedicated callers such as tRNAscan-SE[^trnascan] were run. So "high-quality" below means only the completeness and contamination criteria.

| | Freshwater (on slides) | Marine (on slides) |
|---|---|---|
| MAGs | 335 | 604 |
| Median completeness | 85.3% | 89.7% |
| ≥ 90% complete | 117 | 298 |
| > 90% complete and < 5% contamination | 96 | 271 |
| Contamination > 5% | 79 | 126 |
| Median contigs per MAG | 59 | 37.5 |
| Single-contig MAGs | 1 | 9 |

Two contrasting examples show why both numbers matter. [[mag:sea-magscot_041]], a *Cycloclasticus* from the oil-spill tanks, is 99.81% complete and 0.38% contaminated in 15 contigs. It is as good as a draft genome gets without closing. [[mag:sea-binette_859]], an archaeon of the ammonia-oxidizing genus *Nitrosopelagicus* from the deep Arctic slide (its MAG has none of the three *amo* marker KOs), is 51.39% complete with 6.72% contamination in 42 contigs. Its chat file honestly reports that 605 of its 763 proteins are of unknown function. Any statement that this organism "lacks" a pathway would be close to meaningless: half the genome is missing.

!!! caveat "Caveat: completeness is an estimate, and absence of evidence is not evidence of absence"
    Completeness and contamination are model predictions, not measurements, and they are least reliable for lineages unlike the training data (candidate phyla, reduced symbionts, novel archaea). A 70%-complete MAG is missing about 30% of its genes, and they are not missing at random: rRNA operons, mobile elements, genomic islands and strain-variable regions assemble and bin worst. So the absence of a gene in a MAG is weak evidence that the organism lacks it, especially below about 90% completeness. In this book and in the game, traits are reported as "the genome carries…", never "the organism cannot…". Contamination has the opposite effect: a 7% contaminated bin may carry genes from a different organism that happened to co-vary with it. For example, the *Microcystis* MAG [[mag:dastool-lorbin_032|Microcystis bloom MAG]] is 93.87% complete but 7.45% contaminated, and its chat file warns that some genes may come from a close relative.

## What CheckM2 cannot see: viruses and eukaryotes

Marker-based and function-based quality tools are built for bacterial and archaeal genomes. They can be fooled by bins that are not prokaryotic at all. This project met that problem directly. In the marine dataset, 79 dereplicated representatives had half or more of their DNA on contigs that geNomad[^genomad] classifies as viral. CheckM2 had nevertheless scored them between 50.5% and 87.1% complete (median 61%, median size 1.19 Mb), so they passed every genome-quality filter. GTDB-Tk could not classify any of them; all 79 are "Unclassified" at domain or phylum level. They are large phage and giant-virus genomes, whose many metabolic and translation-related genes (giant viruses can encode even aminoacyl-tRNA synthetases[^schulz2017]) look enough like a partial cell to satisfy a model trained on cells.

A second screen used Tiara, a deep-learning classifier that labels contigs as prokaryotic, eukaryotic or organellar[^tiara]. Twenty marine bins had half or more of their DNA on contigs Tiara calls eukaryotic. Because Tiara also calls giant-virus contigs eukaryotic (giant viruses are often integrated into, and share genes with, algal genomes[^moniruzzaman2020]), the viral screen runs first; ten bins were flagged by both, leaving ten eukaryote-only bins (algae and protists). In the freshwater dataset neither screen flagged any representative. One further marine bin, a human skin bacterium (*Cutibacterium acnes*) at 0.3% of a deep-water slide, was removed by hand as handling contamination. All of these remain in the sample clustering. They are simply not drawn, and each slide's profile is renormalized without them.

!!! caveat "Caveat: a bin that passes CheckM2 is not necessarily a cell"
    If you reuse MAG catalogues, from this project or anywhere else, screen for viral and eukaryotic content before treating "≥ 50% complete" as meaning "a prokaryotic genome". Here the rule was simple and conservative: a bin with ≥ 50% of its base pairs on geNomad-viral contigs is a virus; a bin with ≥ 50% on Tiara-eukaryotic contigs (after the viral screen) is a eukaryote. The minimum standards for reporting uncultivated virus genomes are separate from those for MAGs[^miuvig], and eukaryote bins need eukaryote-aware completeness tools (BUSCO-type single-copy orthologues), which were not in the analysis container. High-quality eukaryote bins may be added to the game later as their own creatures.

## A MAG is a population, not a cell

It is easy to talk about a MAG as if it were the genome of one organism. It is not. Reads from millions of cells, often from several closely related strains and from different samples, were collapsed into a consensus. The contigs follow the majority path through each variable region, and genes present in only some strains may be absent, split into separate small contigs that failed to bin, or wrongly assigned to the bin. In freshwater lineages like the acI Actinobacteria and the LD12 (freshwater SAR11) clade, single-cell genomes and metagenomic time series show that co-occurring populations within a "species" can be genetically distinct and have different seasonal dynamics[^garcia2018]. The MAG [[mag:dastool-maxbin_001]], an LD12-clade *Fontibacterium* that is the single most abundant MAG on two of the five freshwater slides and second on a third, is best read as a population consensus spanning Lake Winnipeg, northern lakes and Hudson Bay at Churchill.

!!! caveat "Caveat: consensus genomes hide strains"
    A co-assembled MAG pools strains across all samples in which they occur. Gene content may be a mosaic that no individual cell carries, and strain-specific genes (often the ecologically interesting ones: phage defence, surface structures, substrate transporters) are most likely to be missing. Treat MAG gene content as describing a population.

## Annotation: from sequence to function

Once bins are fixed, their genes are predicted and annotated. Bakta[^bakta] identifies coding sequences (using the Prodigal gene model[^prodigal]), rRNAs, tRNAs and other features, and assigns product names by alignment-free lookup against a large curated database followed by protein homology searches. Protein domains are matched to Pfam families[^pfam]. Independently, KofamScan assigns KEGG orthologues (KOs) using profile hidden Markov models with KO-specific score thresholds[^kofam]. The KOs are then mapped onto KEGG modules, the pathway units that underlie the module-completeness values in each dossier[^kegg]. KEGG-Decoder condenses KO lists into completeness scores for named functions (photosystems, nitrogen and sulfur pathways, transporters, vitamin synthesis) and was designed for exactly this kind of MAG-scale survey[^kdecoder]. antiSMASH detects [[term:biosynthetic gene cluster|biosynthetic gene clusters]] for secondary metabolites[^antismash7], and dbCAN annotates carbohydrate-active enzymes against the CAZy families[^dbcan3][^cazy]. Because the marine representatives were chosen after the binners' own metabolism stage had run, the pipeline re-ran the KEGG mapping, module completeness and KEGG-Decoder steps on the representatives. This raised KEGG-Decoder coverage from 106 to 800 of the 821 marine MAGs.

The game's trait icons come from a deliberately cautious set of rules over these annotations (`genotype()` in `tools/build_slides.py`). A rhodopsin chip requires a KofamScan rhodopsin hit or a Bakta product naming a rhodopsin other than heliorhodopsin. Nitrogenase requires at least two of the three structural subunits (NifH, NifD, NifK), not a lone look-alike. Ammonia monooxygenase and particulate methane monooxygenase share KEGG orthologues, so the call is made by lineage and product name. Dissimilatory sulfite reductase is called "breathes sulfate" only in known sulfate-reducing lineages, because the same enzyme runs in reverse in sulfur oxidizers. These rules trade sensitivity for specificity, which is the right choice for a teaching resource but means the game under-reports some traits.

!!! think "Think about it"
    [[mag:dastool-vamb_534]], a *Planktothrix agardhii* MAG that is the most abundant organism on the Winnipeg Rivers slide, has 4,826 predicted proteins, of which 2,614 are annotated only as hypothetical. If you wanted to know whether this population produces microcystin, which line of evidence in the genome would convince you, and what would absence of the gene cluster from a 93.6%-complete MAG tell you?

## From genomes to the game

Three products of this pipeline reach the player. The **depth table** groups samples into slides (clustering uses every bin); then, with the viral, eukaryotic and contaminant bins removed from each slide's mean profile, it sets which microbes appear on each slide and how many of each are drawn (Chapter 9). The **taxonomy** from GTDB-Tk sets each microbe's name, its place on the 🧩 taxonomy map, and its default cartoon shape (Chapter 8). The **annotations** set the trait chips, motility style and the facts in each microbe's chat dossier. Every dossier sentence is tagged as coming from the genome, from published knowledge of relatives, or as a guess.

!!! try "Try it in the game"
    Open the [[slide:sea-b]] slide, zoom to ×400 or more and tap a few microbes. On each card, compare the completeness and contamination figures with the traits listed. Then find [[mag:sea-magscot_041]] and [[mag:sea-binette_202]], two of the most abundant genomes in the oil-spill tanks. Which of their traits would you trust most, and which would you want to confirm with a second line of evidence? Repeat on the [[slide:sea-f]] slide with [[mag:sea-binette_859]], a genome only about half complete.

!!! curriculum "Manitoba curriculum"
    **Grade 9 (SCI.9.E.21; legacy S1-1-13):** "structure, function, and location of genetic material. Include: … human genome, DNA, genes, chromosomes …", and the "relationships among DNA, chromosomes, genes, and the expression of traits". A MAG's gene count, genome size and trait genes make these outcomes concrete for organisms with no nucleus. **S1-1-16:** Canadian and international genetics research, e.g. the Human Genome Project. Metagenomics from Manitoba waters is a local example. **Grade 10 (SCI.10.D.2/3):** correlation is not causation. Co-varying coverage is how binning works, and also why contamination happens. **Grade 12 Biology (B12-2-01 to B12-2-06; B12-4-04; B12-5-03):** DNA structure, replication and protein synthesis; "evidence used to classify organisms: … DNA analysis"; and "select and use appropriate tools or procedures to determine and monitor biodiversity in an area", for which metagenomics is a natural extension. **Interdisciplinary Topics in Science 40S (GLO C7):** data reliability, precision and accuracy, which completeness and contamination estimates illustrate well. At lower grades, keep to the ideas that every living thing carries instructions (DNA) and that scientists can read them without growing the microbe.

## Check your understanding

1. Explain why co-assembly of 100 samples can recover a genome that is too rare to assemble from any single sample, and name one cost of co-assembly.
2. A MAG is 72% complete and 1% contaminated. It lacks all genes for the Calvin cycle. What can and cannot be concluded about the organism's capacity for CO₂ fixation?
3. Why did CheckM2 assign 50–87% completeness to 79 marine bins that were mostly viral DNA, and what screens prevented them from appearing as cells in the game?
4. Under MIMAG, what additional evidence beyond completeness and contamination is required for a "high-quality draft", and why was that criterion not applied here?
5. Compare how a single-contig MAG such as [[mag:sea-binette_904]] and a 194-contig MAG such as the *Microcystis* MAG might differ in the genes most likely to be missing.

## References

- Anantharaman K, Brown CT, Hug LA, et al. (2016). Thousands of microbial genomes shed light on interconnected biogeochemical processes in an aquifer system. *Nat Commun* 7:13219. [doi:10.1038/ncomms13219](https://doi.org/10.1038/ncomms13219)
- Aramaki T, Blanc-Mathieu R, Endo H, et al. (2020). KofamKOALA: KEGG Ortholog assignment based on profile HMM and adaptive score threshold. *Bioinformatics* 36(7):2251-2252. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
- Blin K, Shaw S, Augustijn HE, et al. (2023). antiSMASH 7.0: new and improved predictions for detection, regulation, chemical structures and visualisation. *Nucleic Acids Res* 51(W1):W46-W50. [doi:10.1093/nar/gkad344](https://doi.org/10.1093/nar/gkad344)
- Bowers RM, Kyrpides NC, Stepanauskas R, et al. (2017). Minimum information about a single amplified genome (MISAG) and a metagenome-assembled genome (MIMAG) of bacteria and archaea. *Nat Biotechnol* 35(8):725-731. [doi:10.1038/nbt.3893](https://doi.org/10.1038/nbt.3893)
- Camargo AP, Roux S, Schulz F, et al. (2024). Identification of mobile genetic elements with geNomad. *Nat Biotechnol* 42(8):1303-1312. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
- Chan PP, Lin BY, Mak AJ, et al. (2021). tRNAscan-SE 2.0: improved detection and functional classification of transfer RNA genes. *Nucleic Acids Res* 49(16):9077-9096. [doi:10.1093/nar/gkab688](https://doi.org/10.1093/nar/gkab688)
- Chklovski A, Parks DH, Woodcroft BJ, et al. (2023). CheckM2: a rapid, scalable and accurate tool for assessing microbial genome quality using machine learning. *Nat Methods* 20(8):1203-1212. [doi:10.1038/s41592-023-01940-w](https://doi.org/10.1038/s41592-023-01940-w)
- Drula E, Garron ML, Dogan S, et al. (2022). The carbohydrate-active enzyme database: functions and literature. *Nucleic Acids Res* 50(D1):D571-D577. [doi:10.1093/nar/gkab1045](https://doi.org/10.1093/nar/gkab1045)
- Garcia SL, Stevens SLR, Crary B, et al. (2018). Contrasting patterns of genome-level diversity across distinct co-occurring bacterial populations. *ISME J* 12(3):742-755. [doi:10.1038/s41396-017-0001-0](https://doi.org/10.1038/s41396-017-0001-0)
- Graham ED, Heidelberg JF, Tully BJ (2018). Potential for primary productivity in a globally-distributed bacterial phototroph. *ISME J* 12(7):1861-1866. [doi:10.1038/s41396-018-0091-3](https://doi.org/10.1038/s41396-018-0091-3)
- Hyatt D, Chen GL, Locascio PF, et al. (2010). Prodigal: prokaryotic gene recognition and translation initiation site identification. *BMC Bioinformatics* 11:119. [doi:10.1186/1471-2105-11-119](https://doi.org/10.1186/1471-2105-11-119)
- Kanehisa M, Furumichi M, Sato Y, et al. (2023). KEGG for taxonomy-based analysis of pathways and genomes. *Nucleic Acids Res* 51(D1):D587-D592. [doi:10.1093/nar/gkac963](https://doi.org/10.1093/nar/gkac963)
- Kang DD, Li F, Kirton E, et al. (2019). MetaBAT 2: an adaptive binning algorithm for robust and efficient genome reconstruction from metagenome assemblies. *PeerJ* 7:e7359. [doi:10.7717/peerj.7359](https://doi.org/10.7717/peerj.7359)
- Karlicki M, Antonowicz S, Karnkowska A (2022). Tiara: deep learning-based classification system for eukaryotic sequences. *Bioinformatics* 38(2):344-350. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
- Kolmogorov M, Yuan J, Lin Y, et al. (2019). Assembly of long, error-prone reads using repeat graphs. *Nat Biotechnol* 37(5):540-546. [doi:10.1038/s41587-019-0072-8](https://doi.org/10.1038/s41587-019-0072-8)
- Li H (2018). Minimap2: pairwise alignment for nucleotide sequences. *Bioinformatics* 34(18):3094-3100. [doi:10.1093/bioinformatics/bty191](https://doi.org/10.1093/bioinformatics/bty191)
- Mainguy J, Hoede C (2024). Binette: a fast and accurate bin refinement tool to construct high quality metagenome assembled genomes. *J Open Source Softw* 9(102):6782. [doi:10.21105/joss.06782](https://doi.org/10.21105/joss.06782)
- Mistry J, Chuguransky S, Williams L, et al. (2021). Pfam: The protein families database in 2021. *Nucleic Acids Res* 49(D1):D412-D419. [doi:10.1093/nar/gkaa913](https://doi.org/10.1093/nar/gkaa913)
- Moniruzzaman M, Weinheimer AR, Martinez-Gutierrez CA, et al. (2020). Widespread endogenization of giant viruses shapes genomes of green algae. *Nature* 588(7836):141-145. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
- Moss EL, Maghini DG, Bhatt AS (2020). Complete, closed bacterial genomes from microbiomes using nanopore sequencing. *Nat Biotechnol* 38(6):701-707. [doi:10.1038/s41587-020-0422-6](https://doi.org/10.1038/s41587-020-0422-6)
- Nayfach S, Roux S, Seshadri R, et al. (2021). A genomic catalog of Earth's microbiomes. *Nat Biotechnol* 39(4):499-509. [doi:10.1038/s41587-020-0718-6](https://doi.org/10.1038/s41587-020-0718-6)
- Nissen JN, Johansen J, Allesøe RL, et al. (2021). Improved metagenome binning and assembly using deep variational autoencoders. *Nat Biotechnol* 39(5):555-560. [doi:10.1038/s41587-020-00777-4](https://doi.org/10.1038/s41587-020-00777-4)
- Pan S, Zhu C, Zhao XM, et al. (2022). A deep siamese neural network improves metagenome-assembled genomes in microbiome datasets across different environments. *Nat Commun* 13(1):2326. [doi:10.1038/s41467-022-29843-y](https://doi.org/10.1038/s41467-022-29843-y)
- Parks DH, Imelfort M, Skennerton CT, et al. (2015). CheckM: assessing the quality of microbial genomes recovered from isolates, single cells, and metagenomes. *Genome Res* 25(7):1043-1055. [doi:10.1101/gr.186072.114](https://doi.org/10.1101/gr.186072.114)
- Parks DH, Rinke C, Chuvochina M, et al. (2017). Recovery of nearly 8,000 metagenome-assembled genomes substantially expands the tree of life. *Nat Microbiol* 2(11):1533-1542. [doi:10.1038/s41564-017-0012-7](https://doi.org/10.1038/s41564-017-0012-7)
- Roux S, Adriaenssens EM, Dutilh BE, et al. (2019). Minimum Information about an Uncultivated Virus Genome (MIUViG). *Nat Biotechnol* 37(1):29-37. [doi:10.1038/nbt.4306](https://doi.org/10.1038/nbt.4306)
- Rühlemann MC, Wacker EM, Ellinghaus D, et al. (2022). MAGScoT: a fast, lightweight and accurate bin-refinement tool. *Bioinformatics* 38(24):5430-5433. [doi:10.1093/bioinformatics/btac694](https://doi.org/10.1093/bioinformatics/btac694)
- Schulz F, Yutin N, Ivanova NN, et al. (2017). Giant viruses with an expanded complement of translation system components. *Science* 356(6333):82-85. [doi:10.1126/science.aal4657](https://doi.org/10.1126/science.aal4657)
- Schwengers O, Jelonek L, Dieckmann MA, et al. (2021). Bakta: rapid and standardized annotation of bacterial genomes via alignment-free sequence identification. *Microb Genom* 7(11). [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
- Sereika M, Kirkegaard RH, Karst SM, et al. (2022). Oxford Nanopore R10.4 long-read sequencing enables the generation of near-finished bacterial genomes from pure cultures and metagenomes without short-read or reference polishing. *Nat Methods* 19(7):823-826. [doi:10.1038/s41592-022-01539-7](https://doi.org/10.1038/s41592-022-01539-7)
- Sieber CMK, Probst AJ, Sharrar A, et al. (2018). Recovery of genomes from metagenomes via a dereplication, aggregation and scoring strategy. *Nat Microbiol* 3(7):836-843. [doi:10.1038/s41564-018-0171-1](https://doi.org/10.1038/s41564-018-0171-1)
- Tully BJ, Graham ED, Heidelberg JF (2018). The reconstruction of 2,631 draft metagenome-assembled genomes from the global oceans. *Sci Data* 5:170203. [doi:10.1038/sdata.2017.203](https://doi.org/10.1038/sdata.2017.203)
- Tyson GW, Chapman J, Hugenholtz P, et al. (2004). Community structure and metabolism through reconstruction of microbial genomes from the environment. *Nature* 428(6978):37-43. [doi:10.1038/nature02340](https://doi.org/10.1038/nature02340)
- Wang Z, You R, Han H, et al. (2024). Effective binning of metagenomic contigs using contrastive multi-view representation learning. *Nat Commun* 15(1):585. [doi:10.1038/s41467-023-44290-z](https://doi.org/10.1038/s41467-023-44290-z)
- Wu YW, Simmons BA, Singer SW (2016). MaxBin 2.0: an automated binning algorithm to recover genomes from multiple metagenomic datasets. *Bioinformatics* 32(4):605-607. [doi:10.1093/bioinformatics/btv638](https://doi.org/10.1093/bioinformatics/btv638)
- Xue W, Liu Z, Zhang Y, et al. (2025). LorBin: efficient binning of long-read metagenomes by multiscale adaptive clustering and evaluation. *Nat Commun* 16. [doi:10.1038/s41467-025-64916-8](https://doi.org/10.1038/s41467-025-64916-8)
- Zheng J, Ge Q, Yan Y, et al. (2023). dbCAN3: automated carbohydrate-active enzyme and substrate annotation. *Nucleic Acids Res* 51(W1):W115-W121. [doi:10.1093/nar/gkad328](https://doi.org/10.1093/nar/gkad328)

[^tyson2004]: Tyson et al. (2004). *Nature*. [doi:10.1038/nature02340](https://doi.org/10.1038/nature02340)
[^anantharaman2016]: Anantharaman et al. (2016). *Nat Commun*. [doi:10.1038/ncomms13219](https://doi.org/10.1038/ncomms13219)
[^tully2018]: Tully et al. (2018). *Sci Data*. [doi:10.1038/sdata.2017.203](https://doi.org/10.1038/sdata.2017.203)
[^parks2017]: Parks et al. (2017). *Nat Microbiol*. [doi:10.1038/s41564-017-0012-7](https://doi.org/10.1038/s41564-017-0012-7)
[^nayfach2021]: Nayfach et al. (2021). *Nat Biotechnol*. [doi:10.1038/s41587-020-0718-6](https://doi.org/10.1038/s41587-020-0718-6)
[^sereika2022]: Sereika et al. (2022). *Nat Methods*. [doi:10.1038/s41592-022-01539-7](https://doi.org/10.1038/s41592-022-01539-7)
[^moss2020]: Moss et al. (2020). *Nat Biotechnol*. [doi:10.1038/s41587-020-0422-6](https://doi.org/10.1038/s41587-020-0422-6)
[^flye]: Kolmogorov et al. (2019). *Nat Biotechnol*. [doi:10.1038/s41587-019-0072-8](https://doi.org/10.1038/s41587-019-0072-8)
[^minimap2]: Li (2018). *Bioinformatics*. [doi:10.1093/bioinformatics/bty191](https://doi.org/10.1093/bioinformatics/bty191)
[^metabat2]: Kang et al. (2019). *PeerJ*. [doi:10.7717/peerj.7359](https://doi.org/10.7717/peerj.7359)
[^maxbin2]: Wu et al. (2016). *Bioinformatics*. [doi:10.1093/bioinformatics/btv638](https://doi.org/10.1093/bioinformatics/btv638)
[^vamb]: Nissen et al. (2021). *Nat Biotechnol*. [doi:10.1038/s41587-020-00777-4](https://doi.org/10.1038/s41587-020-00777-4)
[^semibin]: Pan et al. (2022). *Nat Commun*. [doi:10.1038/s41467-022-29843-y](https://doi.org/10.1038/s41467-022-29843-y)
[^comebin]: Wang et al. (2024). *Nat Commun*. [doi:10.1038/s41467-023-44290-z](https://doi.org/10.1038/s41467-023-44290-z)
[^lorbin]: Xue et al. (2025). *Nat Commun*. [doi:10.1038/s41467-025-64916-8](https://doi.org/10.1038/s41467-025-64916-8)
[^dastool]: Sieber et al. (2018). *Nat Microbiol*. [doi:10.1038/s41564-018-0171-1](https://doi.org/10.1038/s41564-018-0171-1)
[^binette]: Mainguy and Hoede (2024). *J Open Source Softw*. [doi:10.21105/joss.06782](https://doi.org/10.21105/joss.06782)
[^magscot]: Rühlemann et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btac694](https://doi.org/10.1093/bioinformatics/btac694)
[^checkm1]: Parks et al. (2015). *Genome Res*. [doi:10.1101/gr.186072.114](https://doi.org/10.1101/gr.186072.114)
[^checkm2]: Chklovski et al. (2023). *Nat Methods*. [doi:10.1038/s41592-023-01940-w](https://doi.org/10.1038/s41592-023-01940-w)
[^mimag]: Bowers et al. (2017). *Nat Biotechnol*. [doi:10.1038/nbt.3893](https://doi.org/10.1038/nbt.3893)
[^trnascan]: Chan et al. (2021). *Nucleic Acids Res*. [doi:10.1093/nar/gkab688](https://doi.org/10.1093/nar/gkab688)
[^genomad]: Camargo et al. (2024). *Nat Biotechnol*. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
[^schulz2017]: Schulz et al. (2017). *Science*. [doi:10.1126/science.aal4657](https://doi.org/10.1126/science.aal4657)
[^tiara]: Karlicki et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
[^moniruzzaman2020]: Moniruzzaman et al. (2020). *Nature*. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
[^miuvig]: Roux et al. (2019). *Nat Biotechnol*. [doi:10.1038/nbt.4306](https://doi.org/10.1038/nbt.4306)
[^garcia2018]: Garcia et al. (2018). *ISME J*. [doi:10.1038/s41396-017-0001-0](https://doi.org/10.1038/s41396-017-0001-0)
[^bakta]: Schwengers et al. (2021). *Microb Genom*. [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
[^prodigal]: Hyatt et al. (2010). *BMC Bioinformatics*. [doi:10.1186/1471-2105-11-119](https://doi.org/10.1186/1471-2105-11-119)
[^pfam]: Mistry et al. (2021). *Nucleic Acids Res*. [doi:10.1093/nar/gkaa913](https://doi.org/10.1093/nar/gkaa913)
[^kofam]: Aramaki et al. (2020). *Bioinformatics*. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
[^kegg]: Kanehisa et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkac963](https://doi.org/10.1093/nar/gkac963)
[^kdecoder]: Graham et al. (2018). *ISME J*. [doi:10.1038/s41396-018-0091-3](https://doi.org/10.1038/s41396-018-0091-3)
[^antismash7]: Blin et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkad344](https://doi.org/10.1093/nar/gkad344)
[^dbcan3]: Zheng et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkad328](https://doi.org/10.1093/nar/gkad328)
[^cazy]: Drula et al. (2022). *Nucleic Acids Res*. [doi:10.1093/nar/gkab1045](https://doi.org/10.1093/nar/gkab1045)
