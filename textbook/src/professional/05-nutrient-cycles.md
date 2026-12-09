---
title: Nutrient cycles
chapter: 5
curriculum: [SCI.4.E.14, SCI.7.E.22, SCI.7.E.23, 7-1-12, 2-4-12, 8-4-17, SCI.10.E.20, SCI.10.E.21, SCI.10.E.14, S2-1-01, S2-1-02, C11-4-13, C11-4-19]
---

# Nutrient cycles

Biogeochemical cycles are usually drawn as boxes (reservoirs) connected by arrows (fluxes). Almost every arrow that
involves a change in oxidation state is catalyzed by enzymes, and for nitrogen and sulfur most of those enzymes are
found only in bacteria and archaea. The previous chapter asked how a cell makes a living; this chapter turns the
question around and asks what the collective living of microbes does to a lake or a sea. We follow carbon, nitrogen,
phosphorus and sulfur through the game's MAGs, then look at the cycle that most shapes Manitoba's waters: the
phosphorus-driven eutrophication of Lake Winnipeg and the cyanobacterial blooms it feeds.

Two warnings frame everything that follows. A MAG records the genetic capacity for a transformation, not its rate;
rates are measured with incubations, isotope tracers and mass balances. And the 939 genomes in the game are the
dominant, well-assembled members of plankton communities: the top 95% of each slide's abundance, after dereplication
and after viral and eukaryotic bins were removed. Sediment, anoxic bottom water and particle-attached communities,
where much of the nitrogen and sulfur cycling happens, are under-represented.

## Carbon

**Fixation.** CO₂ enters the organic pool through six known autotrophic pathways. In the game's MAGs the
[[term:Calvin–Benson–Bassham cycle]] dominates: KEGG-Decoder finds RuBisCO in the cyanobacteria, in the bacterial
ammonia oxidizers and in many facultatively autotrophic Proteobacteria. Module completeness overstates the count,
because several Calvin-cycle enzymes are shared with the pentose phosphate pathway and gluconeogenesis; 64 freshwater
and 254 marine MAGs reach two-thirds completeness, but only 4 and 2 are complete, and RuBisCO and
phosphoribulokinase are the diagnostic steps. The reductive TCA cycle, used by Campylobacterota, is at least
two-thirds complete in seven marine MAGs, including the *Sulfurimonas* [[mag:sea-binette_202]] that dominates the
oil-spill tanks. The 3-hydroxypropionate and 4-hydroxybutyrate cycles appear in partial form in archaeal and some
bacterial MAGs. Quantitatively, though, most CO₂ fixation in these waters is by algae and cyanobacteria, and the algae
are not in the game (Chapter 4).

**Remineralization.** The bulk of organic carbon fixed in a lake or sea is respired back to CO₂ by heterotrophic
bacteria within days to weeks. This is the [[term:microbial loop]] of Chapter 6, and in carbon-budget terms it means
that bacteria process a large fraction of primary production. The enzymes for it (glycolysis, the TCA cycle,
respiratory chains, peptidases and carbohydrate-active enzymes) are the most widespread functions in the data set.

**Methane.** In anoxic sediments and flooded soils, archaea produce methane from CO₂ and H₂, acetate or methylated
compounds. Methane that escapes oxidation makes freshwater systems a globally significant methane source, large
enough to offset a substantial part of the continental carbon sink in one synthesis[^bastviken2011]. None of the game's MAGs
has a methanogenesis module more than half complete, and no methanogen archaeon made it onto a slide: methanogens
live mainly in sediments and anoxic bottom water, which were barely sampled. The aerobic side of the methane cycle is
present: the methanotrophs [[mag:dastool-vamb_617]] (*Methylobacter_C*, Lake Winnipeg) and
[[mag:dastool-lorbin_123]] (*Methylocystis*, Winnipeg rivers) carry particulate methane monooxygenase. In ice-covered
lakes, methane accumulates under the ice in winter and is oxidized or released at ice-out, so the timing of sampling
matters a great deal for which methanotrophs are found.

## Nitrogen

Nitrogen exists in nine oxidation states, from ammonium (−3) to nitrate (+5), and microbes move it among nearly all of
them. Figure 5.1 tabulates the main transformations with the number of game MAGs carrying marker genes for each. Each
row is a reaction or pathway, not an organism: a MAG can appear in several rows, and one genome rarely carries a whole
cycle.

![Nitrogen transformations and the genomic evidence for each, with counts of game MAGs (freshwater / marine)](figures/professional-05-nitrogen-cycle.svg)

**Nitrogen fixation.** [[term:nitrogen fixation|Nitrogen fixation]] reduces N₂ to NH₃ with nitrogenase, an oxygen-sensitive enzyme
that costs 16 ATP per N₂. The structural genes are *nifH* (the iron protein) and *nifD*/*nifK* (the
molybdenum–iron protein). Because the iron protein has look-alikes (the ChlL/BchL subunits of light-independent
protochlorophyllide reductase share its fold), the game requires at least two of the three structural proteins by
Bakta product name, or three nitrogen-fixation KOs, before it draws a nitrogen fixer. Only one freshwater MAG passes:
[[mag:dastool-comebin_2991]], a filamentous *Capilliphycus robustus* (Microcoleaceae) from [[slide:group-b]], with
the nitrogenase iron protein, the MoFe protein β chain, NifE, NifN and NifW. Three marine MAGs pass, all
non-cyanobacterial: two Campylobacterota (*Sulfurimonas* [[mag:sea-binette_143]] and *Arcobacter*
[[mag:sea-binette_569]]) and a sulfate-reducing *Desulforhopalus* ([[mag:sea-magscot_651]]). This matches surveys of
*nifH* diversity, which find nitrogenase in many bacterial lineages beyond cyanobacteria[^zehr2003], and ocean
metagenomes in which heterotrophic Proteobacteria and Planctomycetes are abundant diazotrophs[^delmont2018].

!!! caveat "Caveat: where are Lake Winnipeg's nitrogen fixers?"
    Lake Winnipeg's summer blooms are dominated by the heterocystous, nitrogen-fixing cyanobacteria *Aphanizomenon*
    and *Dolichospermum*[^mckindles2019]. None of the game's MAGs belongs to these genera, and the only freshwater
    nitrogen fixer in the game is a minor member of [[slide:group-b]]. This is a textbook case of absence of
    evidence. Possible reasons include the season and stations sampled, size fractionation and filtration (bloom
    colonies and filaments can be large and patchy), the difficulty of assembling and binning highly microdiverse
    bloom populations, and the 95% abundance cut used to draw slides. The data cannot distinguish these
    explanations, and they cannot show that nitrogen fixation was unimportant.

**Nitrification and anammox.** Ammonia oxidation by bacteria and archaea and complete ammonia oxidation by
*Nitrospira* were introduced in Chapter 4; the game has three freshwater and one marine ammonia oxidizer
([[mag:dastool-vamb_595]], [[mag:dastool-semibin_449]], [[mag:dastool-comebin_303|the comammox-candidate *Nitrospira* MAG]],
[[mag:sea-binette_518|a deep-water *Nitrosopumilus*]]). Nitrite oxidation can also be a separate step: the freshwater
*Nitrotoga* [[mag:dastool-comebin_3630]] carries a nitrite oxidoreductase α subunit. Low numbers are expected: nitrifiers are slow-growing and
usually make up a small percentage of cells. [[term:anammox|Anammox]] (anaerobic ammonium oxidation with nitrite to N₂) was
predicted from thermodynamics and mass balance long before its catalysts were found: a planctomycete identified from a
wastewater bioreactor[^strous1999], later shown to remove fixed nitrogen in the anoxic water of the Black
Sea[^kuypers2003]. No anammox bacterium (Brocadiales) is among the game's MAGs, consistent with the scarcity of
anoxic water in the samples.

**Denitrification.** [[term:denitrification|Denitrification]] is the stepwise respiratory reduction of nitrate to N₂ via nitrite,
nitric oxide and nitrous oxide (NO₃⁻ → NO₂⁻ → NO → N₂O → N₂), carried out by facultative anaerobes when oxygen runs
out. It returns fixed nitrogen to the atmosphere and, when the last step is missing, releases the greenhouse gas N₂O.
The contrast between data sets is striking: the denitrification module is at least three-quarters complete in one
freshwater MAG but 28 marine ones, and KEGG-Decoder finds a complete nitrous-oxide reductase in 14 and 66. Most of the
marine denitrifiers are psychrophilic Alteromonadaceae (*Colwellia*, *Cognaticolwellia*) and Rhodobacteraceae from
the Churchill sea-ice tanks. [[mag:sea-binette_849]], a *Colwellia* that is 99.96% complete in 12 contigs and the
fifth most abundant microbe on [[slide:sea-b]] (3.6%), carries periplasmic and additional nitrate reductases, nitrite
reductase, nitric-oxide reductase and nitrous-oxide reductase. Many genomes carry only part of the pathway, so
denitrification in nature is often a relay among organisms, and partial denitrifiers that lack nitrous-oxide
reductase are a source of N₂O.

**Organic nitrogen.** Urea, a product of animal excretion and of fertilizer runoff, is a nitrogen source for
phytoplankton and bacteria. The catalytic urease α subunit is annotated in 27 freshwater and 109 marine MAGs, and KEGG-Decoder scores a complete
urea transporter in 20 and 116. Amino acids and peptides are the other major organic nitrogen pool, taken up by the many peptidase-rich
heterotrophs described in Chapter 6.

## Phosphorus

Phosphorus has no significant gas phase and no redox cycle in the water column; it moves as phosphate between
dissolved, particulate, organic and mineral pools. That makes it the element most likely to limit growth over long
time scales in fresh water, and the one whose supply humans most easily change.

The genomic signature of phosphorus scarcity is high-affinity uptake. The phosphate-specific ABC transporter
(PstSCAB) is complete in 246 of 335 freshwater MAGs (73%) and 322 of 604 marine MAGs (53%), and polyphosphate
kinase, which lets cells store phosphate as polyphosphate when it is plentiful, is annotated in 195 and 288. Genes
for phosphonate transport or metabolism (C–P compounds that some microbes can break down to scavenge phosphorus) are
annotated in 110 and 340 MAGs. Note that the full CP-lyase operon, the classic phosphonate-cleaving pathway, is not
complete in any MAG by KEGG-Decoder's definition, so most of these hits are transporters and accessory proteins.

The decisive evidence that phosphorus controls lake productivity comes from whole-ecosystem experiments at the
Experimental Lakes Area in northwestern Ontario, a short drive from the Manitoba border. Fertilizing one basin of a
divided lake with carbon, nitrogen and phosphorus and the other with only carbon and nitrogen produced a
cyanobacterial bloom only in the basin that received phosphorus[^schindler1974]. A 37-year experiment then showed that
cutting nitrogen inputs while phosphorus stayed high did not reduce algal biomass, because nitrogen-fixing
cyanobacteria made up the deficit[^schindler2008]. The management lesson is to control phosphorus.

## Sulfur

Sulfur cycles between sulfate (+6), the dominant form in seawater, and sulfide (−2) in anoxic sediments. Sulfate
concentrations are about a hundred-fold lower in most fresh waters than in seawater, so the sulfur cycle is much more
prominent on the marine slides.

**Assimilation and organic sulfur.** All cells need reduced sulfur for cysteine and methionine. The assimilatory
sulfate reduction module is at least two-thirds complete in 9 freshwater but 145 marine MAGs. In the sea, a major
organic sulfur compound is dimethylsulfoniopropionate ([[term:DMSP]]), an osmolyte made in large amounts by marine
algae. Bacteria either demethylate it (keeping the sulfur) or cleave it to the volatile dimethylsulfide, which affects
cloud formation. KEGG-Decoder finds a complete DMSP demethylation pathway in 99 marine MAGs but only 5 freshwater
ones, an expected contrast that is a useful check on the annotations. Rhodobacteraceae such as
[[mag:sea-dastool-lorbin_032]] (*Sulfitobacter*) are typical DMSP demethylators.

**Dissimilatory sulfur metabolism.** [[term:sulfate reduction]] (respiration of sulfate to sulfide) uses the Dsr
enzyme system and is carried out by anaerobes such as Desulfobacterota. The only MAG the game draws as a sulfate
breather is [[mag:sea-magscot_651]] (*Desulforhopalus_A*), from the sea-ice tanks, which is also a nitrogen fixer.
Twenty-eight other MAGs have a Dsr module at least two-thirds complete, but these are mostly sulfur oxidizers using it
in reverse, such as the SUP05-clade *Pseudothioglobus* [[mag:sea-binette_285]] of the deep Arctic. Sulfide and
thiosulfate oxidation genes are widespread (Chapter 4). Even in oxygenated water, anoxic microzones inside sinking
particles can host sulfate reduction, so a few sulfate reducers in plankton samples are not surprising.

!!! caveat "Caveat: relative abundance cannot show a flux"
    A slide's profile is a cluster-mean of relative abundances (each sample's MAG depths divided by their total).
    If ammonia oxidizers make up 1.5% of one slide and 0.5% of another, that does not mean three times more
    nitrification: the total number of cells may differ, the cells may differ in activity, and an increase in one
    taxon necessarily lowers the share of all others. Relative data are compositional; absolute abundance needs an
    independent measurement such as flow cytometry or a spike-in standard[^props2017], and process rates need
    process measurements.

## Coupled cycles and metabolic handoffs

The four cycles are drawn separately, but in a cell they are linked by electrons. Every oxidation needs a matching
reduction, so a microbe that oxidizes one element usually reduces another. [[mag:sea-binette_143]], the second
*Sulfurimonas* of the oil-spill tanks, illustrates how tightly the cycles can be wired into one genome: it carries
complete modules for nitrogen fixation and denitrification, an assimilatory nitrate reductase, sulfide-oxidation genes
and the reductive TCA cycle. Such an organism could, in principle, oxidize sulfide with nitrate, fix CO₂, and fix N₂
when ammonium runs out, linking the sulfur, nitrogen and carbon cycles inside a single cell. A more surprising coupling
was found in the candidate phylum NC10, whose members oxidize methane anaerobically using nitrite and generate their
own oxygen internally from nitric oxide[^ettwig2010].

More often, a pathway is split among organisms. When thousands of genomes were reconstructed from a single aquifer,
few organisms could carry out more than one or two consecutive steps of a multi-step redox pathway such as
denitrification or sulfur oxidation; intermediates were handed from one population to the next[^anantharaman2016].
The game's data show the same pattern. Of the 29 MAGs whose denitrification module is at least three-quarters
complete, only seven have every step, and many more MAGs carry a single step (14 freshwater and 66 marine MAGs have a
complete nitrous-oxide reductase, many without the upstream enzymes). In practice, this means that the "nitrogen cycle"
of a lake is a network of partial specialists, and that the products released to the environment (nitrite, N₂O,
thiosulfate) depend on which specialists are present and active.

Stoichiometry links the cycles too. Phytoplankton biomass has roughly fixed ratios of carbon, nitrogen and
phosphorus, so the supply of the scarcest element sets how much carbon can be fixed. When phosphorus is abundant and
nitrogen is scarce, nitrogen fixers are favoured; when both are abundant, the excess supports blooms whose decay
consumes oxygen and drives the anaerobic processes (denitrification, sulfate reduction, methanogenesis) of sediments
and bottom water. Understanding one element's cycle in Lake Winnipeg means understanding the others.

## Eutrophication and cyanobacterial blooms in Lake Winnipeg

Lake Winnipeg, among the largest lakes in the world by area[^mckindles2019], is shallow for its size and drains a
vast agricultural watershed that reaches into four provinces and four US states. The Red River delivers a
disproportionate share of its phosphorus. Over the late twentieth century phosphorus loading rose sharply, blooms of
nitrogen-fixing cyanobacteria became extensive and frequent from the mid-1990s, and the lake became one of the most
rapidly eutrophied large lakes on Earth; changes in land use, livestock production, flooding and climate all
contributed[^schindler2012]. [[term:eutrophication]] in this sense is the over-enrichment of a water body with
nutrients, leading to excess algal and cyanobacterial growth, reduced water clarity, oxygen depletion when the bloom
decays, and in some cases toxin production.

**Toxins.** Microcystins are cyclic heptapeptides that inhibit eukaryotic protein phosphatases and are toxic to the
liver. They are made by a hybrid non-ribosomal peptide synthetase and polyketide synthase encoded by the *mcy* gene
cluster, first characterized in *Microcystis aeruginosa*[^tillett2000] and later in *Planktothrix*[^christiansen2003].
In a 2013 survey of Lake Winnipeg, microcystins were the most abundant cyanotoxin across stations, highest in the
north basin, and sequencing of *mcyA* in fall samples showed that the potential toxin producers were *Planktothrix*
and *Microcystis*[^mckindles2019]. Both genera are in the game. The *Microcystis* MAG
[[mag:dastool-lorbin_032|*Microcystis* sp. from the prairie bloom lakes]], sixth most abundant on
[[slide:group-d]] (3.5%), has an antiSMASH cluster 76% similar to the microcystin-LR reference and Bakta annotations
of microcystin synthetases D, I and J. The *Planktothrix agardhii* MAG [[mag:dastool-vamb_534]], the top microbe of
the Winnipeg rivers ([[slide:group-c]]), has a gene annotated "microcystin synthetase" and an anabaenopeptin cluster
with 100% similarity to its reference. Cyanobacterial blooms in Lake Winnipeg also contain non-protein amino acids such
as β-methylamino-L-alanine (BMAA) and its isomers, at concentrations that vary with depth and nutrient
status[^bishop2018]. Sediment records from lakes along a human-impact gradient suggest that microcystin-producing
potential rose around the 1980s with climate warming, even in less-impacted lakes[^erratt2023].

!!! caveat "Caveat: a gene name is not a toxin"
    Searching the game's annotations for "microcystin" returns over a hundred MAGs, but almost all hits are
    "Microcystinase C" or "MlrC" homologues, enzymes associated with microcystin *degradation*, carried by
    heterotrophs. Only two MAGs carry synthetase genes. antiSMASH similarity scores also need care: a flavobacterial
    cluster that is 11% similar to the microcystin reference ([[mag:sea-binette_266]]) shares a few generic domains,
    not a toxin pathway. Finally, having *mcy* genes does not mean producing toxin; strains with and without intact
    clusters coexist, and production depends on conditions.

The ecology of these blooms illustrates many of the themes of this book. Gas vesicles (Chapter 3) let
*Microcystis* and *Planktothrix* regulate buoyancy and form surface scums in calm weather. Nitrogen fixation lets
heterocystous genera grow when phosphorus is abundant but nitrogen is not, which is why nitrogen control alone fails.
The heterotrophs that dominate the bloom lakes, such as the gliding, protein-degrading Saprospiraceae
[[mag:dastool-metabat_6681]] (12.3% of [[slide:group-d]]), recycle the bloom's organic matter. And when the bloom
collapses, respiration can deplete oxygen in bottom water and release phosphorus from sediments, feeding the next
bloom.

!!! curriculum "Manitoba curriculum"
    **K–4.** Legacy 2-4-12 (substances that pollute water, including sewage); renewed SCI.4.E.14, "the cycling of
    matter and flow of energy among organisms and non-living parts of an ecosystem", with microbes as the
    recyclers.
    **Grades 5–8.** SCI.7.E.22, "the need for the recycling of nutrients and for the replenishing of energy within
    ecosystems"; SCI.7.E.23 effects of changed conditions, including "polluted water"; legacy 7-1-12 decomposers
    "Include: micro-organisms". Legacy 8-4-17, substances that pollute water and "ways to reduce or eliminate
    effects", fits phosphorus control in the Red River and Lake Winnipeg watershed.
    **Grades 9–12.** The strongest fit: renewed SCI.10.E.20 "biogeochemical cycles (e.g., carbon, nitrogen, oxygen,
    phosphorous)", SCI.10.E.21 "lake eutrophication", SCI.10.E.14 "carbon cycling"; legacy S2-1-01 (carbon,
    nitrogen and oxygen cycles) and S2-1-02 (factors that disturb biogeochemical cycles). The Grade 10 C.1 example,
    "Analyze local water bodies for signs of eutrophication (nitrates, phosphates, algae)", can use the game's bloom
    slides. Chemistry 11 C11-4-13 (ppm, ppb, mol/L) and C11-4-19 (treating a water supply) connect nutrient and
    toxin concentrations to drinking water.

!!! try "Try it in the game"
    Compare [[slide:group-a]] (Lake Winnipeg) with [[slide:group-d]] (prairie bloom lakes). On each slide, find the
    microbes that carry the 🌿 makes oxygen, 🌬️ nitrogen fixer and 🎈 gas bubbles chips. Which slide has more?
    Then open the card for [[mag:dastool-vamb_534]] and ask it how it stays near the surface. Use this chapter's
    caveat box to decide what the game can and cannot tell you about nitrogen fixation in Lake Winnipeg.

!!! think "Think about it"
    The marine slides have 28 denitrifiers among 604 MAGs, the freshwater slides one among 335. Suggest one
    environmental and one methodological explanation, and design a sampling plan that would test the environmental
    one.

## Check your understanding

1. Why does the game require two nitrogenase structural proteins, not just one *nifH*-like gene, before calling a
   MAG a nitrogen fixer?
2. Summarize the results of the Experimental Lakes Area fertilization experiments and explain why they lead to
   phosphorus, not nitrogen, control for Lake Winnipeg.
3. A Dsr module is two-thirds complete in a MAG from the SUP05 clade. Is it a sulfate reducer? Explain how the game
   decides.
4. Give three reasons, other than true absence, why *Aphanizomenon* and *Dolichospermum* might be missing from the
   game's MAGs.
5. What evidence would you need, beyond a MAG with an *mcy* cluster, to conclude that microcystin was being produced
   at a site?
6. Why is DMSP demethylation a useful internal check on the annotations of the marine and freshwater data sets?

## References

- Anantharaman K, Brown CT, Hug LA, et al. (2016). Thousands of microbial genomes shed light on interconnected biogeochemical processes in an aquifer system. *Nat Commun* 7:13219. [doi:10.1038/ncomms13219](https://doi.org/10.1038/ncomms13219)
- Bastviken D, Tranvik LJ, Downing JA, et al. (2011). Freshwater methane emissions offset the continental carbon sink. *Science* 331(6013):50. [doi:10.1126/science.1196808](https://doi.org/10.1126/science.1196808)
- Bishop SL, Kerkovius JK, Menard F, et al. (2018). N-β-Methylamino-L-alanine and its naturally occurring isomers in cyanobacterial blooms in Lake Winnipeg. *Neurotox Res* 33(1):133-142. [doi:10.1007/s12640-017-9820-z](https://doi.org/10.1007/s12640-017-9820-z)
- Christiansen G, Fastner J, Erhard M, et al. (2003). Microcystin biosynthesis in *Planktothrix*: genes, evolution, and manipulation. *J Bacteriol* 185(2):564-572. [doi:10.1128/JB.185.2.564-572.2003](https://doi.org/10.1128/JB.185.2.564-572.2003)
- Delmont TO, Quince C, Shaiber A, et al. (2018). Nitrogen-fixing populations of Planctomycetes and Proteobacteria are abundant in surface ocean metagenomes. *Nat Microbiol* 3(7):804-813. [doi:10.1038/s41564-018-0176-9](https://doi.org/10.1038/s41564-018-0176-9)
- Erratt KJ, Creed IF, Lobb DA, et al. (2023). Climate change amplifies the risk of potentially toxigenic cyanobacteria. *Glob Chang Biol* 29(18):5240-5249. [doi:10.1111/gcb.16838](https://doi.org/10.1111/gcb.16838)
- Ettwig KF, Butler MK, Le Paslier D, et al. (2010). Nitrite-driven anaerobic methane oxidation by oxygenic bacteria. *Nature* 464(7288):543-548. [doi:10.1038/nature08883](https://doi.org/10.1038/nature08883)
- Kuypers MM, Sliekers AO, Lavik G, et al. (2003). Anaerobic ammonium oxidation by anammox bacteria in the Black Sea. *Nature* 422(6932):608-611. [doi:10.1038/nature01472](https://doi.org/10.1038/nature01472)
- McKindles KM, Zimba PV, Chiu AS, et al. (2019). A multiplex analysis of potentially toxic cyanobacteria in Lake Winnipeg during the 2013 bloom season. *Toxins (Basel)* 11(10):587. [doi:10.3390/toxins11100587](https://doi.org/10.3390/toxins11100587)
- Props R, Kerckhof FM, Rubbens P, et al. (2017). Absolute quantification of microbial taxon abundances. *ISME J* 11(2):584-587. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
- Schindler DW (1974). Eutrophication and recovery in experimental lakes: implications for lake management. *Science* 184(4139):897-899. [doi:10.1126/science.184.4139.897](https://doi.org/10.1126/science.184.4139.897)
- Schindler DW, Hecky RE, Findlay DL, et al. (2008). Eutrophication of lakes cannot be controlled by reducing nitrogen input: results of a 37-year whole-ecosystem experiment. *Proc Natl Acad Sci U S A* 105(32):11254-11258. [doi:10.1073/pnas.0805108105](https://doi.org/10.1073/pnas.0805108105)
- Schindler DW, Hecky RE, McCullough GK (2012). The rapid eutrophication of Lake Winnipeg: greening under global change. *J Great Lakes Res* 38(S3):6-13. [doi:10.1016/j.jglr.2012.04.003](https://doi.org/10.1016/j.jglr.2012.04.003)
- Strous M, Fuerst JA, Kramer EH, et al. (1999). Missing lithotroph identified as new planctomycete. *Nature* 400(6743):446-449. [doi:10.1038/22749](https://doi.org/10.1038/22749)
- Tillett D, Dittmann E, Erhard M, et al. (2000). Structural organization of microcystin biosynthesis in *Microcystis aeruginosa* PCC7806: an integrated peptide-polyketide synthetase system. *Chem Biol* 7(10):753-764. [doi:10.1016/s1074-5521(00)00021-1](https://doi.org/10.1016/s1074-5521%2800%2900021-1)
- Zehr JP, Jenkins BD, Short SM, et al. (2003). Nitrogenase gene diversity and microbial community structure: a cross-system comparison. *Environ Microbiol* 5(7):539-554. [doi:10.1046/j.1462-2920.2003.00451.x](https://doi.org/10.1046/j.1462-2920.2003.00451.x)

[^bastviken2011]: Bastviken et al. (2011). *Science*. [doi:10.1126/science.1196808](https://doi.org/10.1126/science.1196808)
[^zehr2003]: Zehr et al. (2003). *Environ Microbiol*. [doi:10.1046/j.1462-2920.2003.00451.x](https://doi.org/10.1046/j.1462-2920.2003.00451.x)
[^delmont2018]: Delmont et al. (2018). *Nat Microbiol*. [doi:10.1038/s41564-018-0176-9](https://doi.org/10.1038/s41564-018-0176-9)
[^mckindles2019]: McKindles et al. (2019). *Toxins (Basel)*. [doi:10.3390/toxins11100587](https://doi.org/10.3390/toxins11100587)
[^strous1999]: Strous et al. (1999). *Nature*. [doi:10.1038/22749](https://doi.org/10.1038/22749)
[^kuypers2003]: Kuypers et al. (2003). *Nature*. [doi:10.1038/nature01472](https://doi.org/10.1038/nature01472)
[^schindler1974]: Schindler (1974). *Science*. [doi:10.1126/science.184.4139.897](https://doi.org/10.1126/science.184.4139.897)
[^schindler2008]: Schindler et al. (2008). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.0805108105](https://doi.org/10.1073/pnas.0805108105)
[^props2017]: Props et al. (2017). *ISME J*. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
[^schindler2012]: Schindler et al. (2012). *J Great Lakes Res*. [doi:10.1016/j.jglr.2012.04.003](https://doi.org/10.1016/j.jglr.2012.04.003)
[^tillett2000]: Tillett et al. (2000). *Chem Biol*. [doi:10.1016/s1074-5521(00)00021-1](https://doi.org/10.1016/s1074-5521%2800%2900021-1)
[^christiansen2003]: Christiansen et al. (2003). *J Bacteriol*. [doi:10.1128/JB.185.2.564-572.2003](https://doi.org/10.1128/JB.185.2.564-572.2003)
[^bishop2018]: Bishop et al. (2018). *Neurotox Res*. [doi:10.1007/s12640-017-9820-z](https://doi.org/10.1007/s12640-017-9820-z)
[^erratt2023]: Erratt et al. (2023). *Glob Chang Biol*. [doi:10.1111/gcb.16838](https://doi.org/10.1111/gcb.16838)
[^ettwig2010]: Ettwig et al. (2010). *Nature*. [doi:10.1038/nature08883](https://doi.org/10.1038/nature08883)
[^anantharaman2016]: Anantharaman et al. (2016). *Nat Commun*. [doi:10.1038/ncomms13219](https://doi.org/10.1038/ncomms13219)
