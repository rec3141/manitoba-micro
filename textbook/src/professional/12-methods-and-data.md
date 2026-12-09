---
title: Methods and data
chapter: 12
curriculum: [SCI.9.E.21, S1-1-13, SCI.10.C.2, SCI.10.D.2, B12-4-04, B12-5-03, C11-4-13]
---

# Methods and data

This chapter documents how the game's microbes were made, from water samples to talking cartoons, so that a reader can judge every number in this book and reuse the data responsibly. It follows the project's runbook (`docs/PIPELINE.md`) and the scripts in `tools/`. Where those sources name a tool, the tool is named and its paper cited. Where they are silent, for example on software versions, this chapter says so rather than guessing.

![The Manitoba Micro data pipeline from samples to slides and chat](figures/professional-12-pipeline.svg)

## 1. Samples and sequencing

The two datasets, `freshwater` and `marine`, are registered in `tools/datasets.json`. The freshwater dataset holds samples from Lake Winnipeg, lakes across Manitoba, the Red and Assiniboine rivers in Winnipeg, prairie lakes with cyanobacterial blooms, and nine December 2024 samples from the Churchill Marine Observatory. The marine dataset holds samples from the outdoor sea-ice tanks at the Churchill Marine Observatory (clean and oiled, 2024 and 2025), the Hudson Bay coast near Churchill and Chesterfield Inlet, and a 2025 High Arctic cruise among the Queen Elizabeth Islands in Nunavut, west and southwest of Ellesmere Island around Eureka and Nansen sounds (sea ice, surface water, the subsurface chlorophyll layer and deep water to about 200 m). Each sample was sequenced on Oxford Nanopore flow cells with barcoding. Flow-cell and barcode identifiers form the private sample keys. The per-sample depth tables contain 232 freshwater and 276 marine samples. Samples labelled as soil were excluded from slide building (`exclude_habitats`).

Long nanopore reads matter for this kind of work. Reads of several kilobases span repeats and conserved regions that break short-read assemblies, and with current chemistries and basecallers nanopore-only metagenomes can give near-finished bacterial genomes without short-read or reference polishing.[^sereika2022] Earlier, closed genomes from complex microbiomes were obtained from long-read assemblies polished with short reads.[^moss2020] Nine marine MAGs in the game are single contigs, among them the 639 kb *Minusculum* genome [[mag:sea-binette_904]] and the 3.9 Mb *Halopseudomonas* genome [[mag:sea-binette_361]], which is the second most common microbe on [[slide:sea-c]]. One freshwater MAG, [[mag:dastool-comebin_272]], is also a single contig. A single contig is not by itself a closed genome: showing that its ends join needs the assembly graph or other evidence, which the game's tables do not record.

## 2. Assembly, mapping and binning

All processing up to annotated MAGs was done by the `mag_analysis` stage of the danaSeq pipeline, running in an Apptainer container on the Grex cluster. The runbook names the assembler (Flye, in the assembly's label), the bin refiners (DAS Tool, Binette, MAGScoT), CheckM2 and GTDB-Tk, and the annotation and screening tools (Bakta, KofamScan, KEGG-Decoder, antiSMASH, dbCAN, geNomad, Tiara). It does not name the read aligner or give software versions.

**[[term:Co-assembly]].** All reads of a dataset were pooled and assembled together with Flye, a repeat-graph assembler designed for long, error-prone reads.[^flye] The assembly's label in the project's data portal (`freshwater-coassembly-flye-nanoraw`) records a Flye co-assembly of raw nanopore reads. Co-assembly raises the coverage of rare populations, because every sample contributes reads. The price is that closely related strains from different samples can merge into one consensus or break the assembly graph.

**Mapping and depth.** Reads from each sample were mapped back to the co-assembly, and the per-contig depth table (`mapping/depths.txt`, one column per sorted BAM file) feeds both binning and abundance. The runbook does not record which aligner produced the BAM files; minimap2 is the usual long-read aligner.[^minimap2] `tools/mag_sample_depths.py` reduces the table to a MAG × sample matrix of [[term:length-weighted mean depth]]: the sum over a MAG's contigs of depth × length, divided by the MAG's total length.

**Binning.** Contigs were grouped into bins by several independent binners that use tetranucleotide composition and differential coverage across samples. The representative MAG identifiers show which binners contributed: MetaBAT 2,[^metabat2] VAMB,[^vamb] SemiBin,[^semibin] COMEBin,[^comebin] MaxBin 2[^maxbin2] and LorBin, a binner designed for long-read metagenomes.[^lorbin]

**Refinement and dereplication.** Bins from all binners were combined by bin-refinement tools that score candidate bins by single-copy marker genes and keep the best non-redundant set: DAS Tool,[^dastool] Binette[^binette] and MAGScoT.[^magscot] The surviving representatives are stored under `binning/derep/representatives/`. The freshwater representatives are all DAS Tool winners. Among the marine representatives, Binette supplied most, with the rest from MAGScoT and DAS Tool (Table 1). The runbook does not record the dereplication thresholds or how ties between refiners were broken.

| | Freshwater | Marine |
|---|---|---|
| Samples in depth table | 232 | 276 |
| Representative MAGs | 490 | 821 |
| Source of representatives | DAS Tool: COMEBin 286, LorBin 83, MetaBAT 2 70, SemiBin 23, VAMB 21, MaxBin 2 7 | Binette 663, MAGScoT 52, DAS Tool 106 |
| Left off as viral (geNomad ≥ 50% of bp) | 0 | 79 |
| Left off as eukaryotic (Tiara ≥ 50% of bp) | 0 | 10 |
| Left off as contaminant (hand list) | 0 | 1 |
| Samples on slides / slides | 137 / 5 | 234 / 7 |
| MAGs drawn on slides | 335 | 604 |

Table 1. Counts computed from `tools/data/<dataset>/` and `js/data-real.js`.

## 3. Quality and taxonomy

**[[term:Completeness]] and [[term:contamination]]** were estimated with CheckM2, which predicts both from the annotated gene content using machine-learning models trained on reference genomes, rather than from fixed lineage marker sets.[^checkm2] Every representative in both datasets has completeness of at least 50% and contamination below 10%. That corresponds to at least the medium-quality tier of the MIMAG standard.[^mimag] (MIMAG's high-quality tier also requires rRNA and tRNA genes, which the game's tables do not report.) Among the 939 on-slide MAGs, 367 have more than 90% completeness and less than 5% contamination (368 at 90% or more; one marine MAG is exactly 90.0%). The median completeness is 85.3% (freshwater) and 89.7% (marine). The median contig count is 59 (freshwater) and 37.5 (marine).

**Taxonomy** was assigned with GTDB-Tk,[^gtdbtk2] which places genomes in the Genome Taxonomy Database reference tree.[^gtdb2022] It assigns species by [[term:average nucleotide identity]] to reference genomes, using the roughly 95% boundary that separates most prokaryotic species.[^jain2018] Lineage strings in the game (`d__…;p__…;…;s__…`) are GTDB's. An empty `s__` means the MAG received no species assignment in this run: 462 of the 939 on-slide MAGs (168 freshwater, 294 marine). Some may represent species with no reference genome, but incomplete sequence or an inadequate alignment to the closest reference can also prevent assignment. The game's tables keep only the lineage string, not GTDB-Tk's ANI, alignment fraction or placement statistics.

!!! caveat "Caveat: CheckM2 can score a virus as a genome"
    Quality estimators look for the genes of a cellular genome. A large phage or giant-virus bin can carry enough of them, such as replication, nucleotide-metabolism and translation-related genes, to pass. In the marine dataset, 79 representatives with CheckM2 completeness between 50.5% and 87.1% (median 61%) had at least half their DNA on contigs that geNomad calls viral. For example, one 1.87 Mb bin, 87.1% "complete", had 99.5% of its DNA on four viral contigs. All 79 were unclassified by GTDB-Tk at domain or phylum level, a second warning sign. They are excluded from the slides (Section 5). They are real, interesting viral genomes, but they are not cells.

## 4. Annotation

Gene calling and functional annotation used several complementary tools. Each answers a different question, and each has its own thresholds.

- **Bakta** annotated the co-assembly's contigs with standardized gene products, Pfam-based hits and database cross-references.[^bakta] `tools/mag_bakta_traits.py` assigns contigs to MAGs and counts product names and Pfam hits for marker sets (flagellin, motor, chemotaxis, pili, gliding, nitrogenase, photosystem, reaction centre, rhodopsin, gas vesicle, magnetosome, CRISPR, S-layer and others). Bakta's protein and "hypothetical or unknown" counts give the dossier fields `proteins` and `hypothetical_or_unknown`.
- **KofamScan** assigned KEGG orthologues with profile HMMs and adaptive score thresholds.[^kofam] `tools/mag_ko_traits.py` reports, for each marker set, how many of its KOs are present (for example `flagellum: 10/10`).
- **[[term:KEGG module]] completeness** (0–1) for each MAG comes from the danaSeq metabolism stage (`kegg_module_completeness.py`), shown in the project's KEGG heatmap.[^kegg]
- **KEGG-Decoder** summarizes KOs into the completeness of biogeochemical functions and pathways, such as "thiosulfate oxidation" or "nitrous-oxide reduction".[^kdecoder] Because danaSeq's metabolism tables originally covered only the original binners' bins, `tools/run-reps-metabolism-grex.sh` re-ran the annotation mapping, module completeness and KEGG-Decoder for the dereplicated representatives. For the marine data this raised KEGG-Decoder coverage from 106 to 800 of 821 MAGs.
- **antiSMASH** detected biosynthetic gene clusters and their similarity to characterized clusters in MIBiG.[^antismash7] A "76% similar to microcystin-LR" call means that share of the reference cluster's genes have hits, not that the products are 76% alike.
- **dbCAN** assigned carbohydrate-active enzyme families[^dbcan3] from the CAZy classification[^cazy] and predicted substrates.
- **geNomad** classified contigs as chromosomal, plasmid or viral.[^genomad] **Tiara** classified contigs as prokaryotic, eukaryotic or organellar with a deep-learning model.[^tiara]

`tools/mag_dossier_extra.py` also extracts ecosystem-service scores from the pipeline's outputs. Their scoring scheme is not documented in the runbook, so this book does not lean on them.

## 5. From MAGs to slides

**Sample filtering.** Samples whose MAGs sum to a total depth below 5 were dropped as too thin to profile (`MIN_DEPTH = 5`), along with excluded habitats.

**Relative abundance.** For each sample, a MAG's depth was divided by the sum over all representative MAGs. Depth is proportional to genome copies, so this approximates the share of genome copies, and roughly of cells, assuming one genome copy per cell. That assumption fails for polyploid cyanobacteria and for cells caught mid-replication.

**Clustering.** Relative abundances were [[term:Hellinger transformation|Hellinger-transformed]] (square root),[^legendre2001] and samples were clustered by Ward's minimum-variance hierarchical method.[^ward1963] `cluster_samples.py` reports, for k = 2–10, the cluster sizes and the silhouette width[^rousseeuw1987] computed on Bray–Curtis dissimilarities.[^braycurtis1957] The code notes that average linkage chained almost every sample into one cluster, which is why Ward's method was used. k was chosen by hand where clusters were balanced and geographically sensible: k = 5 for freshwater and k = 7 for marine. Clusters with fewer than five samples (`MIN_CLUSTER = 5`) were not made into slides.

**Screening.** Clustering used every representative MAG. Afterwards, in each cluster's mean profile, three kinds of bin were set to zero and the profile renormalized (`tools/build_slides.py`):

- [[term:viral bin|viral bins]]: half or more of the bin's DNA on geNomad viral contigs (`tools/viral_frac.py`, threshold `VIRAL_MAX = 0.5`);
- eukaryotic bins: half or more on Tiara eukaryotic contigs (`tools/euk_frac.py`, `EUK_MAX = 0.5`), applied after the viral screen because Tiara also calls giant-virus contigs eukaryotic (giant viruses carry many eukaryote-like genes and can be integrated in algal genomes[^moniruzzaman2020]);
- hand-listed contaminants in `tools/exclude_mags.json`, currently one *Cutibacterium acnes* genome (a human skin bacterium).

The 10 marine eukaryotic bins range from 1.2 to 32.9 Mb. The runbook flags them as future game creatures once a eukaryote-aware quality tool (BUSCO, compleasm or EukCC) is available.

**The 95% cut.** Each slide is the cluster's screened mean relative-abundance profile, cut to the most abundant MAGs that together reach 95% (`TOP = 0.95`) and renormalized. A MAG's "percent of cells" on its card is its share of that cut profile. Slides therefore show between 49 and 206 microbes.

**Phenotypes.** `build_slides.py` gives each microbe a cartoon from two sources. Shape and default movement come from lineage tables (`GENUS`, `FAMILY_MORPH`, `ORDER_MORPH`, `CLASS_MORPH`), for example filaments for Microcoleaceae and Nostocaceae. Gene-based traits come from `genotype()`, which applies lineage-gated rules to the Bakta and KofamScan counts and KEGG module completeness. Examples:

| Trait | Rule (abridged) |
|---|---|
| flagellum | ≥ 6 of 10 flagellar KOs (≥ 8 in Bacteroidota), or, outside Bacteroidota, ≥ 6 Bakta flagellar products plus flagellin or motor |
| gliding | ≥ 3 Bakta gliding-motility products (overrides flagellum in Bacteroidota) |
| gas vesicles | ≥ 3 Bakta gas-vesicle products |
| pump rhodopsin | a rhodopsin KO, or a Bakta rhodopsin product that is not a heliorhodopsin |
| oxygenic photosynthesis | Photosystem II module M00161 ≥ 0.5, ≥ 5 photosystem products, or a PSII KO |
| nitrogen fixation | ≥ 2 of NifH, NifD, NifK products, or ≥ 3 nitrogen-fixation KOs |
| ammonia vs methane oxidation | *amo/pmo* KOs or modules, decided by lineage and product names |
| sulfate reduction | Dsr module (M00596 ≥ 0.66) or KOs **and** a known sulfate-reducing lineage; otherwise, or with Sox module M00595 ≥ 0.66, "sulfur oxidizer" |
| denitrification | module M00529 ≥ 0.75 |
| drifter | none of flagellum, gliding or pili |

Lineage gates guard against known traps. Dissimilatory sulfite reductase runs in reverse in sulfur oxidizers. *amo* and *pmo* share KEGG orthologues. Stray flagellin annotations turn up in gliding Bacteroidota. Rules still err: Chapter 10 shows how the "methane eater" label on [[mag:sea-magscot_041]] is likely an alkane oxidizer.

**Names.** Each microbe gets a nickname, made unique across the game. The most abundant microbe keeps a shared name and others are renamed, with renames recorded in `tools/nick_renames.json`. Genus names that are GTDB placeholders (such as `UBA955`) are shown in quotation marks.

## 6. Dossiers and chat text

`tools/make_dossiers.py` writes one JSON dossier per on-slide microbe, bringing together identity, quality, slides (percent of cells, rank, site names), Bakta and KofamScan marker counts, KEGG module and KEGG-Decoder completeness, antiSMASH clusters, CAZyme families and substrates, ecosystem-service scores and up to 220 notable gene products. AI agents wrote each microbe's card and chat text from its dossier, following `tools/chat_brief.md`: a persona, three reading levels (K–4, 5–8, 9–12) and an 11-part knowledge base in which every sentence is tagged (genome), (relatives) or (guess). `tools/check_chat.py` checks lengths, banned jargon and phrases, and each level's graded vocabulary. In the game, a small language model plays the microbe, using that file as its whole knowledge base.

!!! caveat "Caveat: AI-written text is a secondary source"
    The chat files were written by language models and checked automatically for form, not line by line for truth. They draw on the dossiers, but "(relatives)" sentences rest on the models' general knowledge of a lineage, and "(guess)" sentences are speculation by design. This book takes numbers only from the dossiers and checks chat statements against them. Anyone reusing the chat text should do the same, and should never cite it as evidence about an organism.

## 7. What the data can and cannot tell you

**Relative, not absolute.** Every abundance in the game is a proportion. [[term:Compositional data]] carry a closure constraint: an increase in one taxon forces apparent decreases in others. Differential-abundance methods behave very differently depending on library size, sparsity and compositional effects,[^weiss2017] and estimating true fold-changes requires modelling the unknown sampling fraction of each sample.[^lin2020] Absolute abundances need an extra measurement such as flow-cytometric cell counts multiplied by relative abundances.[^props2017] The game has no cell counts. A microbe at 6% of a turbid river and at 6% of a clear lake may differ a hundredfold in cells per millilitre.

**Depth is genome copies.** Depth-based abundance counts genome copies, which differ from cells by ploidy and replication state, and favour organisms whose contigs bin well. Organisms that did not form a representative MAG (rare populations, strain-mixed populations, many eukaryotes) are missing from the denominator.

**MAGs are incomplete and composite.** A 75%-complete MAG lacks about a quarter of its genes. A missing pathway is absence of evidence, not evidence of absence. Contamination up to 10% can add genes from other organisms, and a MAG is a consensus of a population, not one cell's genome. Genome size estimates and gene counts inherit both errors.

**Annotation is transfer.** Every function is inferred by similarity to characterized proteins. A gene labelled "nitrate reductase" may reduce nitrate, belong to a related family, or be a fragment. In the freshwater dossiers, a median of about 73% of proteins carry hypothetical or unknown labels (54% in marine), so most of each genome's biology is not reflected in its traits.

**Clusters are averages.** Slides pool 9 to 48 samples from different places, dates and depths. Within-cluster variation, seasonality and single-site events are averaged away. Because clusters were formed from the communities themselves, comparing slides is descriptive. It is not a test of an external factor.

**One dataset, one assembly.** Freshwater and marine data were assembled separately. The same population can appear under different identifiers in the two datasets, and identifiers are not stable across re-runs.

!!! caveat "Caveat: absence of evidence"
    A trait missing from a card can mean the gene is absent, lies in the missing part of an incomplete MAG, or is annotated under another name. No methanogen, few nitrogen fixers and no pathogens appear on the slides. That reflects sampling (open water and ice, not sediment), assembly (rare organisms do not form MAGs) and the 95% cut as much as biology.

## 8. Privacy and data governance

The repository is public, so `docs/PIPELINE.md` restricts what may be published. Per-sample depths, flow-cell and barcode identifiers, sample names and exact coordinates stay in `tools/data/<dataset>/`, which is excluded from version control. The published game contains only aggregates: slide-level mean profiles, site names, and coordinates rounded to 0.01° (about 1 km). The dossiers in `tools/data/dossiers/` sit in the same local, unpublished directory. These rules protect the communities and partners who shared samples. They are consistent with the principle that data about Indigenous lands and communities stay under community governance (Chapter 11).

## 9. Reusing the data

**What is public.** `js/data-real.js` defines `window.MM_REAL = {taxa, samples}`.

- `taxa` maps each MAG identifier (marine identifiers start with `sea-`) to its game record: `name`, `nickname`, `domain`, `group` (phylum), `lineage` (the GTDB string), `genomeMb`, `genes` (trait labels), `traits`, `facts`, `geneFacts`, `hello` and cartoon parameters (`morph`, `move`, `flagella`, `len`, `wid`, `color`, and others).
- `samples` is the list of slides. Each has `id`, `dataset`, `name`, `where`, `blurb`, `habitat`, `habitats` and `projects` (counts per category), `nSamples`, `sites` (name, rounded `lat`/`lon`, and `n` samples) and `mix`, which maps MAG identifiers to their relative abundance in the cut profile.

`js/mags/<id>.js` holds each microbe's chat file (persona, level texts, knowledge base), loaded when its card opens. Together these allow, for example, the rhodopsin and genome-size tables of Chapter 11 to be recomputed in a few lines of Python.

**What is not public, and why.** Sample-level abundances, sequence data and the full annotation tables are not in the repository. Analyses needing them, such as differential abundance between individual oiled and control tanks, require the original data holders. Contact the project through its repository (`rec3141/manitoba-micro`).

**How to cite.** Cite the game and repository for derived data, and the primary tools listed here for the methods: Flye, the binners, DAS Tool, Binette, MAGScoT, CheckM2, GTDB-Tk and GTDB, Bakta, KofamScan and KEGG, KEGG-Decoder, antiSMASH, dbCAN and CAZy, geNomad and Tiara. Report the quality tier of any MAG you use, and state that abundances are cluster-mean relative abundances cut at 95%.

**Good practice for reuse.**

1. Re-derive any number you publish from the files, not from card or chat text.
2. Treat traits as hypotheses. Check the marker counts and lineage before claiming a function.
3. Do not compare abundances across slides as if they were absolute.
4. Respect the privacy boundary: do not attempt to reconstruct sample identities or exact locations.

!!! curriculum "Manitoba curriculum"
    **Grade 9.** SCI.9.E.21 (DNA, genes, genome) and S1-1-13 ("relationships among DNA, chromosomes, genes, and the expression of traits"): the step from gene annotation to trait in Section 5 is a concrete example of genotype to phenotype, with its uncertainties.
    **Grade 10.** SCI.10.C.2: "use scientific notation and metric prefixes to represent large and small SI measurements". Genome sizes (5.04 × 10⁵ to 9.24 × 10⁶ bp) and coordinate rounding (0.01° ≈ 1 km) are good exercises. SCI.10.D.2: correlation is not causation; Section 7.
    **Grade 11 Chemistry.** C11-4-13, concentration units: relative abundance is a proportion, like ppm, and needs a total to become a concentration.
    **Grade 12 Biology.** B12-4-04 (evidence used to classify organisms, including "DNA analysis"): GTDB taxonomy from genome phylogeny. B12-5-03 (tools to "determine and monitor biodiversity"): metagenomics as a monitoring tool and its limits.
    **Interdisciplinary Topics in Science 40S (draft).** C7, data reliability and precision vs accuracy: CheckM2 estimates, the 95% cut and compositional effects.

!!! try "Try it in the game"
    Choose one microbe, open its card and note three facts it states. Then find the same microbe in `js/data-real.js` (search for its identifier) and check its genome size, lineage and share of each slide in `samples[].mix`. Decide for each card fact whether it is a measurement, a rule-based inference or a statement about relatives.

## Check your understanding

1. Why does the game use co-assembly rather than assembling each sample separately, and what is one cost of that choice?
2. A marine bin is 87% complete by CheckM2 but has 99.5% of its DNA on viral contigs. Explain how both can be true and why the game excludes it.
3. Describe the transformations between "mean read depth of a MAG in a sample" and "percent of cells on a slide", and one assumption at each step.
4. Why is the Tiara eukaryote screen run after the geNomad viral screen?
5. Give two reasons a function missing from a MAG's card might still be present in the organism.
6. A colleague wants to test whether oil changes community composition using the slides. What would you advise, and what data would they need to request?

## References

- Aramaki T, Blanc-Mathieu R, Endo H, et al. (2020). KofamKOALA: KEGG Ortholog assignment based on profile HMM and adaptive score threshold. *Bioinformatics* 36(7):2251-2252. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
- Blin K, Shaw S, Augustijn HE, et al. (2023). antiSMASH 7.0: new and improved predictions for detection, regulation, chemical structures and visualisation. *Nucleic Acids Res* 51(W1):W46-W50. [doi:10.1093/nar/gkad344](https://doi.org/10.1093/nar/gkad344)
- Bowers RM, Kyrpides NC, Stepanauskas R, et al. (2017). Minimum information about a single amplified genome (MISAG) and a metagenome-assembled genome (MIMAG) of bacteria and archaea. *Nat Biotechnol* 35(8):725-731. [doi:10.1038/nbt.3893](https://doi.org/10.1038/nbt.3893)
- Bray JR, Curtis JT (1957). An ordination of the upland forest communities of southern Wisconsin. *Ecol Monogr* 27(4):325-349. [doi:10.2307/1942268](https://doi.org/10.2307/1942268)
- Camargo AP, Roux S, Schulz F, et al. (2024). Identification of mobile genetic elements with geNomad. *Nat Biotechnol* 42(8):1303-1312. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
- Chaumeil PA, Mussig AJ, Hugenholtz P, et al. (2022). GTDB-Tk v2: memory friendly classification with the genome taxonomy database. *Bioinformatics* 38(23):5315-5316. [doi:10.1093/bioinformatics/btac672](https://doi.org/10.1093/bioinformatics/btac672)
- Chklovski A, Parks DH, Woodcroft BJ, et al. (2023). CheckM2: a rapid, scalable and accurate tool for assessing microbial genome quality using machine learning. *Nat Methods* 20(8):1203-1212. [doi:10.1038/s41592-023-01940-w](https://doi.org/10.1038/s41592-023-01940-w)
- Drula E, Garron ML, Dogan S, et al. (2022). The carbohydrate-active enzyme database: functions and literature. *Nucleic Acids Res* 50(D1):D571-D577. [doi:10.1093/nar/gkab1045](https://doi.org/10.1093/nar/gkab1045)
- Graham ED, Heidelberg JF, Tully BJ (2018). Potential for primary productivity in a globally-distributed bacterial phototroph. *ISME J* 12(7):1861-1866. [doi:10.1038/s41396-018-0091-3](https://doi.org/10.1038/s41396-018-0091-3)
- Jain C, Rodriguez-R LM, Phillippy AM, et al. (2018). High throughput ANI analysis of 90K prokaryotic genomes reveals clear species boundaries. *Nat Commun* 9(1):5114. [doi:10.1038/s41467-018-07641-9](https://doi.org/10.1038/s41467-018-07641-9)
- Kanehisa M, Furumichi M, Sato Y, et al. (2023). KEGG for taxonomy-based analysis of pathways and genomes. *Nucleic Acids Res* 51(D1):D587-D592. [doi:10.1093/nar/gkac963](https://doi.org/10.1093/nar/gkac963)
- Kang DD, Li F, Kirton E, et al. (2019). MetaBAT 2: an adaptive binning algorithm for robust and efficient genome reconstruction from metagenome assemblies. *PeerJ* 7:e7359. [doi:10.7717/peerj.7359](https://doi.org/10.7717/peerj.7359)
- Karlicki M, Antonowicz S, Karnkowska A (2022). Tiara: deep learning-based classification system for eukaryotic sequences. *Bioinformatics* 38(2):344-350. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
- Kolmogorov M, Yuan J, Lin Y, et al. (2019). Assembly of long, error-prone reads using repeat graphs. *Nat Biotechnol* 37(5):540-546. [doi:10.1038/s41587-019-0072-8](https://doi.org/10.1038/s41587-019-0072-8)
- Legendre P, Gallagher ED (2001). Ecologically meaningful transformations for ordination of species data. *Oecologia* 129(2):271-280. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
- Li H (2018). Minimap2: pairwise alignment for nucleotide sequences. *Bioinformatics* 34(18):3094-3100. [doi:10.1093/bioinformatics/bty191](https://doi.org/10.1093/bioinformatics/bty191)
- Lin H, Peddada SD (2020). Analysis of compositions of microbiomes with bias correction. *Nat Commun* 11(1):3514. [doi:10.1038/s41467-020-17041-7](https://doi.org/10.1038/s41467-020-17041-7)
- Mainguy J, Hoede C (2024). Binette: a fast and accurate bin refinement tool to construct high quality metagenome assembled genomes. *J Open Source Softw* 9(102):6782. [doi:10.21105/joss.06782](https://doi.org/10.21105/joss.06782)
- Moniruzzaman M, Weinheimer AR, Martinez-Gutierrez CA, et al. (2020). Widespread endogenization of giant viruses shapes genomes of green algae. *Nature* 588(7836):141-145. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
- Moss EL, Maghini DG, Bhatt AS (2020). Complete, closed bacterial genomes from microbiomes using nanopore sequencing. *Nat Biotechnol* 38(6):701-707. [doi:10.1038/s41587-020-0422-6](https://doi.org/10.1038/s41587-020-0422-6)
- Nissen JN, Johansen J, Allesøe RL, et al. (2021). Improved metagenome binning and assembly using deep variational autoencoders. *Nat Biotechnol* 39(5):555-560. [doi:10.1038/s41587-020-00777-4](https://doi.org/10.1038/s41587-020-00777-4)
- Pan S, Zhu C, Zhao XM, et al. (2022). A deep siamese neural network improves metagenome-assembled genomes in microbiome datasets across different environments. *Nat Commun* 13(1):2326. [doi:10.1038/s41467-022-29843-y](https://doi.org/10.1038/s41467-022-29843-y)
- Parks DH, Chuvochina M, Rinke C, et al. (2022). GTDB: an ongoing census of bacterial and archaeal diversity through a phylogenetically consistent, rank normalized and complete genome-based taxonomy. *Nucleic Acids Res* 50(D1):D785-D794. [doi:10.1093/nar/gkab776](https://doi.org/10.1093/nar/gkab776)
- Props R, Kerckhof FM, Rubbens P, et al. (2017). Absolute quantification of microbial taxon abundances. *ISME J* 11(2):584-587. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
- Rousseeuw PJ (1987). Silhouettes: a graphical aid to the interpretation and validation of cluster analysis. *J Comput Appl Math* 20:53-65. [doi:10.1016/0377-0427(87)90125-7](https://doi.org/10.1016/0377-0427%2887%2990125-7)
- Rühlemann MC, Wacker EM, Ellinghaus D, et al. (2022). MAGScoT: a fast, lightweight and accurate bin-refinement tool. *Bioinformatics* 38(24):5430-5433. [doi:10.1093/bioinformatics/btac694](https://doi.org/10.1093/bioinformatics/btac694)
- Schwengers O, Jelonek L, Dieckmann MA, et al. (2021). Bakta: rapid and standardized annotation of bacterial genomes via alignment-free sequence identification. *Microb Genom* 7(11):000685. [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
- Sereika M, Kirkegaard RH, Karst SM, et al. (2022). Oxford Nanopore R10.4 long-read sequencing enables the generation of near-finished bacterial genomes from pure cultures and metagenomes without short-read or reference polishing. *Nat Methods* 19(7):823-826. [doi:10.1038/s41592-022-01539-7](https://doi.org/10.1038/s41592-022-01539-7)
- Sieber CMK, Probst AJ, Sharrar A, et al. (2018). Recovery of genomes from metagenomes via a dereplication, aggregation and scoring strategy. *Nat Microbiol* 3(7):836-843. [doi:10.1038/s41564-018-0171-1](https://doi.org/10.1038/s41564-018-0171-1)
- Wang Z, You R, Han H, et al. (2024). Effective binning of metagenomic contigs using contrastive multi-view representation learning. *Nat Commun* 15(1):585. [doi:10.1038/s41467-023-44290-z](https://doi.org/10.1038/s41467-023-44290-z)
- Ward JH (1963). Hierarchical grouping to optimize an objective function. *J Am Stat Assoc* 58(301):236-244. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
- Weiss S, Xu ZZ, Peddada S, et al. (2017). Normalization and microbial differential abundance strategies depend upon data characteristics. *Microbiome* 5(1):27. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)
- Wu YW, Simmons BA, Singer SW (2016). MaxBin 2.0: an automated binning algorithm to recover genomes from multiple metagenomic datasets. *Bioinformatics* 32(4):605-607. [doi:10.1093/bioinformatics/btv638](https://doi.org/10.1093/bioinformatics/btv638)
- Xue W, Liu Z, Zhang Y, et al. (2025). LorBin: efficient binning of long-read metagenomes by multiscale adaptive clustering and evaluation. *Nat Commun* 16. [doi:10.1038/s41467-025-64916-8](https://doi.org/10.1038/s41467-025-64916-8)
- Zheng J, Ge Q, Yan Y, et al. (2023). dbCAN3: automated carbohydrate-active enzyme and substrate annotation. *Nucleic Acids Res* 51(W1):W115-W121. [doi:10.1093/nar/gkad328](https://doi.org/10.1093/nar/gkad328)

[^sereika2022]: Sereika et al. (2022). *Nat Methods*. [doi:10.1038/s41592-022-01539-7](https://doi.org/10.1038/s41592-022-01539-7)
[^moss2020]: Moss et al. (2020). *Nat Biotechnol*. [doi:10.1038/s41587-020-0422-6](https://doi.org/10.1038/s41587-020-0422-6)
[^flye]: Kolmogorov et al. (2019). *Nat Biotechnol*. [doi:10.1038/s41587-019-0072-8](https://doi.org/10.1038/s41587-019-0072-8)
[^minimap2]: Li (2018). *Bioinformatics*. [doi:10.1093/bioinformatics/bty191](https://doi.org/10.1093/bioinformatics/bty191)
[^metabat2]: Kang et al. (2019). *PeerJ*. [doi:10.7717/peerj.7359](https://doi.org/10.7717/peerj.7359)
[^vamb]: Nissen et al. (2021). *Nat Biotechnol*. [doi:10.1038/s41587-020-00777-4](https://doi.org/10.1038/s41587-020-00777-4)
[^semibin]: Pan et al. (2022). *Nat Commun*. [doi:10.1038/s41467-022-29843-y](https://doi.org/10.1038/s41467-022-29843-y)
[^comebin]: Wang et al. (2024). *Nat Commun*. [doi:10.1038/s41467-023-44290-z](https://doi.org/10.1038/s41467-023-44290-z)
[^maxbin2]: Wu et al. (2016). *Bioinformatics*. [doi:10.1093/bioinformatics/btv638](https://doi.org/10.1093/bioinformatics/btv638)
[^lorbin]: Xue et al. (2025). *Nat Commun*. [doi:10.1038/s41467-025-64916-8](https://doi.org/10.1038/s41467-025-64916-8)
[^dastool]: Sieber et al. (2018). *Nat Microbiol*. [doi:10.1038/s41564-018-0171-1](https://doi.org/10.1038/s41564-018-0171-1)
[^binette]: Mainguy and Hoede (2024). *J Open Source Softw*. [doi:10.21105/joss.06782](https://doi.org/10.21105/joss.06782)
[^magscot]: Rühlemann et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btac694](https://doi.org/10.1093/bioinformatics/btac694)
[^checkm2]: Chklovski et al. (2023). *Nat Methods*. [doi:10.1038/s41592-023-01940-w](https://doi.org/10.1038/s41592-023-01940-w)
[^mimag]: Bowers et al. (2017). *Nat Biotechnol*. [doi:10.1038/nbt.3893](https://doi.org/10.1038/nbt.3893)
[^gtdbtk2]: Chaumeil et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btac672](https://doi.org/10.1093/bioinformatics/btac672)
[^gtdb2022]: Parks et al. (2022). *Nucleic Acids Res*. [doi:10.1093/nar/gkab776](https://doi.org/10.1093/nar/gkab776)
[^jain2018]: Jain et al. (2018). *Nat Commun*. [doi:10.1038/s41467-018-07641-9](https://doi.org/10.1038/s41467-018-07641-9)
[^bakta]: Schwengers et al. (2021). *Microb Genom*. [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
[^kofam]: Aramaki et al. (2020). *Bioinformatics*. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
[^kegg]: Kanehisa et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkac963](https://doi.org/10.1093/nar/gkac963)
[^kdecoder]: Graham et al. (2018). *ISME J*. [doi:10.1038/s41396-018-0091-3](https://doi.org/10.1038/s41396-018-0091-3)
[^antismash7]: Blin et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkad344](https://doi.org/10.1093/nar/gkad344)
[^dbcan3]: Zheng et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkad328](https://doi.org/10.1093/nar/gkad328)
[^cazy]: Drula et al. (2022). *Nucleic Acids Res*. [doi:10.1093/nar/gkab1045](https://doi.org/10.1093/nar/gkab1045)
[^genomad]: Camargo et al. (2024). *Nat Biotechnol*. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
[^tiara]: Karlicki et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
[^legendre2001]: Legendre and Gallagher (2001). *Oecologia*. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
[^ward1963]: Ward (1963). *J Am Stat Assoc*. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
[^rousseeuw1987]: Rousseeuw (1987). *J Comput Appl Math*. [doi:10.1016/0377-0427(87)90125-7](https://doi.org/10.1016/0377-0427%2887%2990125-7)
[^braycurtis1957]: Bray and Curtis (1957). *Ecol Monogr*. [doi:10.2307/1942268](https://doi.org/10.2307/1942268)
[^moniruzzaman2020]: Moniruzzaman et al. (2020). *Nature*. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
[^weiss2017]: Weiss et al. (2017). *Microbiome*. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)
[^lin2020]: Lin and Peddada (2020). *Nat Commun*. [doi:10.1038/s41467-020-17041-7](https://doi.org/10.1038/s41467-020-17041-7)
[^props2017]: Props et al. (2017). *ISME J*. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
