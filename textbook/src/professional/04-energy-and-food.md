---
title: Energy and food
chapter: 4
curriculum: [SCI.2.E.8, 3-1-05, SCI.7.E.18, SCI.7.E.20, 7-1-08, 7-1-12, SCI.8.E.16, SCI.8.E.22, SCI.9.E.4, SCI.10.E.14, B11-3-13]
---

# Energy and food

Every cell has to solve two problems at once. It needs a source of free energy to make ATP and maintain a proton
gradient across its membrane, and it needs a source of carbon and reducing power to build biomass. Animals and plants
solve these problems in only two ways (eat organic matter, or photosynthesize). Prokaryotes have found many more.
A litre of Lake Winnipeg water contains cells that harvest light with chlorophyll, cells that harvest it with
bacteriochlorophyll, cells that harvest it with a single retinal-binding protein, cells that oxidize ammonia, sulfide
or methane, and a majority that respire dissolved organic matter, often while using light on the side. This chapter
sets out the vocabulary for these strategies, explains how they are inferred from metagenome-assembled genomes
(MAGs), and uses the game's 939 on-slide MAGs to show how common each strategy is in Manitoba's lakes, rivers,
Hudson Bay and the High Arctic.

## A vocabulary of trophic modes

Microbiologists classify metabolism along three independent axes. The **energy source** is either light
([[term:phototrophy]]) or a chemical redox reaction ([[term:chemotrophy]]). The **electron donor** is either inorganic
(litho-: H₂, NH₃, NO₂⁻, H₂S, S₂O₃²⁻, Fe²⁺) or organic (organo-; methane is an organic C1 donor). The **carbon source** is either
CO₂ ([[term:autotrophy]]) or organic carbon ([[term:heterotrophy]]). A cyanobacterium is a photolithoautotroph, using
light and water as electron donor to fix CO₂. A typical lake heterotroph is a chemoorganoheterotroph. A nitrifier is
a chemolithoautotroph. The combinations that do not fit the plant/animal binary are the interesting ones:
[[term:photoheterotrophy]] (light energy, organic carbon), which is widespread in surface waters, and
[[term:mixotrophy]], in which an organism switches or combines modes depending on conditions. Because the three axes
are independent, a genome marker usually informs only one of them. A rhodopsin or reaction centre is evidence about
the energy source; sulfide- or ammonia-oxidation genes are evidence about the electron donor; RuBisCO or a complete
reductive TCA cycle is evidence about the carbon source. [[mag:sea-binette_202]] carries markers for both sulfide
oxidation and CO₂ fixation, so it can be called a chemolithoautotroph; a bin with sulfur-oxidation genes alone, or an
incomplete or mixed bin, may leave one or more of the three properties unresolved.

The thermodynamic logic is that of the redox tower. Energy is released when electrons move from a donor with a low
(more negative) reduction potential to an acceptor with a higher one. O₂/H₂O sits at the top (+0.82 V at pH 7), so
aerobic respiration of organic matter yields the most energy per electron. Nitrate (NO₃⁻/N₂, about +0.75 V), manganese
and iron oxides, sulfate (SO₄²⁻/HS⁻, about −0.22 V) and CO₂ (CO₂/CH₄, about −0.24 V) follow in descending order. In a
stratified lake sediment, or in the brine channels of decaying sea ice, these acceptors are used up roughly in that
order with depth, which is why different metabolic guilds occupy different layers. Light-driven systems escape the
tower by using a photon to raise an electron to a very negative potential.

![Examples of four combinations of energy and carbon source, with counts of game MAGs (freshwater / marine) whose marker chips point to each; each marker addresses only one axis](figures/professional-04-trophic-modes.svg)

## Reading metabolism from a genome

None of the game's microbes was grown in the laboratory; their metabolism is inferred from gene content. The
danaSeq pipeline predicts genes and annotates them with Bakta[^bakta] (product names and Pfam domains), assigns KEGG
orthologues (KOs) with KofamScan[^kofam], computes the completeness of KEGG modules[^kegg] (the fraction of a
pathway's steps for which a KO was found) and summarizes the KOs into about 150 functions with
KEGG-Decoder[^kdecoder]. The game's own rules then translate this evidence into cartoon traits. They are written out
in `genotype()` in `tools/build_slides.py`, and they are deliberately conservative. For example, a MAG is drawn as an
oxygen-producing phototroph if the Photosystem II module is at least 50% complete, or Bakta finds at least five
photosystem products, or KofamScan finds at least one of the two PSII marker KOs. It is drawn with a "purple light
catcher" if at least two anoxygenic reaction-centre KOs or two Bakta reaction-centre products are present, but only if
it is not already an oxygenic phototroph.

!!! caveat "Caveat: genes are potential, not activity"
    A gene in a MAG shows that a population *can* do something, not that it was doing it when the water was
    sampled. Expression depends on light, substrate, oxygen and regulation, none of which a genome records.
    Module completeness is also biased by MAG completeness: a 60%-complete MAG will on average miss 40% of the
    genes of any pathway, so an incomplete module in an incomplete genome is weak evidence of absence. Conversely,
    annotation by homology can give a gene the name of a well-studied relative while the protein does something else.
    Metatranscriptomics, proteomics, stable-isotope probing or cultures are needed to show activity. Throughout this
    book, "carries the genes for" means exactly that.

The proportions below are proportions of MAGs, not of cells. A trait carried by a few very abundant MAGs can dominate
a slide even if it is rare among genomes, and vice versa; where it matters, abundance-weighted values are given
separately.

## Oxygenic photosynthesis

[[term:oxygenic photosynthesis]] couples two photosystems in series. Photosystem II uses light to extract electrons
from water at the manganese cluster of the oxygen-evolving complex, releasing O₂; Photosystem I re-energizes the
electrons to reduce ferredoxin and NADP⁺. The resulting ATP and NADPH drive CO₂ fixation by RuBisCO in the
[[term:Calvin–Benson–Bassham cycle]]. Among prokaryotes only the Cyanobacteriia do this, and the chloroplasts of
algae and plants descend from a cyanobacterial endosymbiont.

In the game's freshwater set, 11 of 335 MAGs (3.3%) meet the oxygenic-photosynthesis rule, and 10 have a complete
Photosystem II module. The textbook case is [[mag:dastool-vamb_534]], a *Planktothrix agardhii* genome that is the
single most abundant microbe on [[slide:group-c]] (6.5% of the slide's profile). Its 4.85 Mb MAG is 93.6% complete
with 0.9% contamination, and it carries complete Photosystem I, Photosystem II and Calvin-cycle modules, 33
photosystem-related Bakta products including the D1 protein, CP43 and CP47 and the extrinsic PsbO of the
oxygen-evolving complex, and a full set of phycobilisome proteins (the light-harvesting antenna that makes
cyanobacteria blue-green). It also carries eleven gas-vesicle genes, so it can regulate buoyancy in the water column.
The picocyanobacterium [[mag:dastool-comebin_998]] (*Synechococcus_D lacustris*) shows the same core machinery in
a 2.5 Mb genome that is 96.8% complete with 0.1% contamination; it occurs on [[slide:group-b]] and, at lower
abundance, in the Churchill samples of [[slide:group-e]].

Two cautionary examples are worth knowing. First, the phylum Cyanobacteriota in GTDB also contains the
non-photosynthetic class Vampirovibrionia. The game's [[mag:dastool-comebin_706]] and [[mag:dastool-comebin_443]]
belong to it: they have no photosystem genes at all, and the game draws them as flagellated swimmers, not as green
cells. Phylum membership is not a phenotype. Second, the marine MAG [[mag:sea-binette_619]] is a flavobacterium
(*Vicingus*, Bacteroidota) that nonetheless passes the oxygenic rule, with a complete Photosystem II module and 14
photosystem products. No Bacteroidota are known to photosynthesize. The MAG is only 58.4% complete, and the most
parsimonious explanation is that a few contigs from a cyanobacterium or an algal plastid were binned with it. Binning
errors of this kind are exactly what contamination estimates try to capture, and a contamination estimate of 3.4%
does not rule them out.

Only two of the 604 marine MAGs trigger the oxygenic marker rule: the picocyanobacterium [[mag:sea-binette_670]]
(*Synechococcus*) and this doubtful flavobacterium. This is
not because the Arctic lacks photosynthesis. In Hudson Bay, eukaryotic phytoplankton carry the food web: picophytoplankton such as *Micromonas* and
*Bathycoccus* under the ice, and larger diatom-based communities in open water[^jacquemot2022], and the pipeline deliberately removed
bins whose DNA was mostly on contigs that Tiara[^tiara] classifies as eukaryotic. The green layer of
[[slide:sea-e]] is green because of algae that the game does not draw. Absence of cyanobacterial MAGs is therefore
partly real (cyanobacteria are minor in cold polar seas) and partly a filter.

## Anoxygenic phototrophy

Anoxygenic phototrophs use a single type II (quinone-type) or type I (iron–sulfur-type) reaction centre with
bacteriochlorophyll, and cannot split water. Classical purple and green sulfur bacteria live in anoxic, sulfidic, lit
layers of stratified lakes. Far more widespread in oxygenated water are [[term:aerobic anoxygenic phototrophs]]
(AAPs), heterotrophs that make bacteriochlorophyll *a* and a type II reaction centre (PufL and PufM subunits) and use
light to supplement respiration. Infrared fluorescence measurements first showed that AAPs are abundant in the open
ocean[^kolber2000], making up at least 11% of the upper-ocean community in one survey and contributing to carbon
cycling as facultative photoheterotrophs[^kolber2001].

KEGG-Decoder scores the anoxygenic type II reaction centre as fully present in 15 freshwater and 11 marine MAGs, and the
game's rule flags 16 and 11 respectively. Most freshwater cases are Burkholderiales, especially *Polynucleobacter*,
*Hahnella* and *Limnohabitans*, and most marine cases are Rhodobacteraceae. [[mag:dastool-vamb_108]] is a
*Polynucleobacter* that ranks 11th on [[slide:group-a]] (2.1%). It has both reaction-centre KOs, a light-harvesting
B-885 polypeptide and a bacteriochlorophyllide hydratase, and it also has a complete Sox thiosulfate-oxidation module.
On the marine side, [[mag:sea-dastool-lorbin_032]] (*Sulfitobacter*, 99.9% complete in 13 contigs) is the fourth
most abundant microbe in the oil-spill tanks of [[slide:sea-b]] (4.5%). It carries a B-875 light-harvesting protein,
bacteriochlorophyll synthase, the reaction-centre KOs, the Sox module and a complete DMSP demethylation pathway: a
genome built to make a living from light, reduced sulfur and algal osmolytes, depending on what is on offer.

## Rhodopsins: phototrophy with one protein

The simplest light-harvesting system known is a [[term:microbial rhodopsin]]: a seven-helix membrane protein with a
covalently bound retinal chromophore. When retinal absorbs a photon it isomerizes, and the protein pumps a proton (or
sodium or chloride ion) across the membrane, adding to the [[term:proton motive force]] that drives ATP synthase.
Proteorhodopsin was discovered in an uncultured marine gammaproteobacterium from environmental DNA[^beja2000].
Light was later shown to stimulate the growth of a proteorhodopsin-containing marine flavobacterium[^gomez2007], and a
single six-gene cluster (retinal biosynthesis plus the opsin) was enough to give *Escherichia coli* light-driven
photophosphorylation[^martinez2007]. Because the system is so compact it moves readily between lineages by horizontal
gene transfer. Not every rhodopsin is a pump: [[term:heliorhodopsin]], found by functional metagenomics, sits in the
membrane in the opposite orientation and has no demonstrated pumping activity[^pushkarev2018].

The game counts a "light-powered pump" if KofamScan finds the rhodopsin KO or Bakta names a rhodopsin that is not a
heliorhodopsin; a MAG with only a heliorhodopsin gets the separate "mystery light protein" chip. By this rule, 119 of
335 freshwater MAGs (36%) and 128 of 604 marine MAGs (21%) carry a pump rhodopsin, more than all chlorophyll-based
phototrophs combined. Bakta's product names include proteorhodopsin (28 freshwater, 68 marine MAGs), xanthorhodopsin,
actinorhodopsin, bacteriorhodopsin and a generic "rhodopsin". Heliorhodopsins appear in 25 freshwater and 20 marine
MAGs, often alongside a pump.

Weighted by abundance, the share of each slide's profile that belongs to rhodopsin carriers ranges from 9% on the
Hudson Bay coast ([[slide:sea-c]]) to 49% in the prairie bloom lakes ([[slide:group-d]]) and 65% in the High Arctic
sea ice ([[slide:sea-d]]). Much of the sea-ice figure is one genome: [[mag:sea-binette_209]], an actinobacterium of
the genus *Aquiluna* that makes up 30.6% of [[slide:sea-d]]. Its compact 1.43 Mb MAG (97.5% complete) carries
both an actinorhodopsin and a heliorhodopsin, and little else of note: no flagellum, no gliding genes, few
biosynthetic clusters. On [[slide:group-d]], the most abundant microbe, [[mag:dastool-metabat_6681]] (a
Saprospiraceae, 12.3% of the slide), is a gliding, protein-degrading bacterium that also carries proteorhodopsin.
The ecological interpretation is that rhodopsins help heterotrophs survive when organic substrates are scarce or
when respiration is limited; they lower the maintenance cost of being alive in the light rather than supporting
growth on light alone.

!!! caveat "Caveat: a missing rhodopsin may just be missing"
    The most abundant freshwater microbe in the game, the SAR11-clade (LD12) bacterium
    [[mag:dastool-maxbin_001]], has no rhodopsin in its MAG, although rhodopsins are widely reported in SAR11
    genomes. The MAG is 87.4% complete. A single-copy gene has roughly a one-in-eight chance of falling in the
    missing fraction, and rhodopsin genes sit in variable genomic islands that assemble and bin poorly in
    microdiverse populations. The absence is a hypothesis to test, not a finding.

## Chemolithotrophy: living on rocks and gases

Chemolithotrophs oxidize inorganic compounds and usually fix CO₂. Their energy yields are small, so they must process
large fluxes of substrate; their importance lies in the element transformations they catalyze, the subject of
Chapter 5.

**Ammonia oxidation.** The first step of [[term:nitrification]], NH₃ → NH₂OH → NO₂⁻, uses ammonia monooxygenase
(AmoABC). The freshwater MAG [[mag:dastool-vamb_595]] belongs to the Nitrosomonadaceae, the classic bacterial
ammonia oxidizers, and ranks 17th on [[slide:group-a]] (1.5%). Bakta finds the three Amo subunits and a
copper-containing nitrite reductase; KEGG-Decoder finds RuBisCO and 88% of the Calvin cycle. Ammonia-oxidizing
archaea, first isolated from a marine aquarium[^konneke2005], are represented by [[mag:dastool-semibin_449]]
(Nitrososphaeraceae, [[slide:group-c]]) and by a *Nitrosopumilus* MAG, [[mag:sea-binette_518|a deep-water
*Nitrosopumilus*]], on [[slide:sea-f]]. Archaeal ammonia oxidizers fix carbon by the 4-hydroxybutyrate/3-hydroxypropionate
cycle rather than the Calvin cycle, which is consistent with KEGG-Decoder scoring that pathway at 0.4 to 0.6 in
these MAGs and the Calvin cycle low. The Nitrososphaeraceae MAG also carries a urease, which lets it use urea as an
ammonia source.

A remarkable discovery of the last decade is [[term:comammox]], complete ammonia oxidation to nitrate by a single
*Nitrospira* cell[^daims2015][^vankessel2015], overturning a century-old assumption that nitrification is always
split between two guilds. The *Nitrospira* MAG [[mag:dastool-comebin_303|*Nitrospira_D* from the Winnipeg rivers]]
carries AmoABC and urease, which makes it a comammox candidate, but only a gamma subunit and a chaperone of nitrite
oxidoreductase were annotated, not the catalytic NxrA and NxrB, and the MAG is 6.2% contaminated. Confirming
comammox would need the full *nxr* operon in the same genome. The game simply labels it an ammonia eater.

**Sulfur oxidation.** Reduced sulfur compounds (sulfide, elemental sulfur, thiosulfate) are oxidized by the Sox
enzyme system, by sulfide:quinone oxidoreductase, or by a reverse-operating dissimilatory sulfite reductase (rDsr).
The complete Sox module occurs in 18 freshwater and 74 marine MAGs, and KEGG-Decoder's sulfide oxidation function in 83
and 197. Many of these are heterotrophs that use thiosulfate as a supplementary electron donor, like the
*Polynucleobacter* and *Sulfitobacter* above. A dedicated chemolithoautotroph is [[mag:sea-binette_202]], a
*Sulfurimonas* that is the most abundant microbe in both oil-spill tank slides (9.1% of [[slide:sea-b]] and 39.3%
of [[slide:sea-g]]). Its genome has a reductive TCA cycle (scored complete by KEGG-Decoder, two-thirds complete as a KEGG module; the
CO₂-fixation route of Campylobacterota), sulfide oxidation, a quinone-reactive NiFe hydrogenase and a cbb₃-type
high-affinity oxidase. Its one nitrate reductase falls in a complete *assimilatory* nitrate-reduction module (nitrate
to ammonium for biosynthesis), with a NarK transporter; no respiratory nitrate reductase (*napA* or *narG*) and none of
the denitrification marker genes were found. That is the toolkit of a cell that oxidizes sulfide or hydrogen with
oxygen at low concentration. The rarer second *Sulfurimonas* of the tanks, [[mag:sea-binette_143]], does carry a
periplasmic nitrate reductase and a complete denitrification module, and could respire nitrate. Why it bloomed in the tanks is a question for Chapter 9 and
Chapter 10; the genome only says what it could do.

In the deep Arctic ([[slide:sea-f]]), the SUP05-clade gammaproteobacterium [[mag:sea-binette_285]]
(*Pseudothioglobus*, 3.7% of the slide) carries a Dsr module that is two-thirds complete. In sulfate-reducing
bacteria this enzyme reduces sulfite to sulfide; in SUP05 and other sulfur oxidizers it runs in reverse.
`genotype()` resolves the ambiguity by lineage: Dsr is called "breathes sulfate" only in known sulfate-reducing
lineages (Desulfobacterota, *Desulfotomaculum*, *Desulfosporosinus*, Thermodesulfovibrionia), and "sulfur eater"
everywhere else.

**Methane oxidation.** Strictly, methanotrophs are not lithotrophs: methane is an organic one-carbon compound that
serves them as both electron donor and carbon source. They are treated here with the gas oxidizers. Methanotrophs oxidize CH₄ to methanol with particulate (pMMO) or soluble methane
monooxygenase, then to formaldehyde with methanol dehydrogenase, and assimilate formaldehyde by the ribulose
monophosphate or serine pathways. [[mag:dastool-vamb_617]] (*Methylobacter_C*, 96.6% complete) on
[[slide:group-a]] carries the pMMO α and β subunits and a methanol dehydrogenase; [[mag:dastool-lorbin_123]]
(*Methylocystis*) on [[slide:group-c]] carries a particulate methane monooxygenase and, unexpectedly, three Bakta
rhodopsin hits. Freshwater methanotrophs matter because lakes and rivers emit methane at a rate large enough to
offset a substantial part of the continental carbon sink[^bastviken2011]; every molecule oxidized in the water column
is one that does not reach the atmosphere.

!!! caveat "Caveat: ammonia or methane? One enzyme family, two answers"
    AmoA/B/C and PmoA/B/C are homologues of one copper-membrane monooxygenase family, and KEGG assigns them shared
    KOs. The game therefore decides by lineage and product name: a MAG with the monooxygenase is an ammonia eater if
    it belongs to Nitrosomonadaceae, Nitrososphaeria, *Nitrospira* or *Nitrosococcus* (or Bakta names two ammonia
    monooxygenase subunits), and a methane eater if it belongs to a methanotroph lineage. This rule misfires at the
    edges. [[mag:sea-magscot_041]] is a *Cycloclasticus*, a genus described as a degrader of aromatic hydrocarbons
    such as naphthalene and phenanthrene[^dyksterhouse1995]. Because GTDB places it in the order Methylococcales, its
    monooxygenase homologue earns it an "eats methane" chip. Its genome also has 75% of KEGG-Decoder's naphthalene
    degradation pathway, which fits its oil-tank habitat better. Members of this enzyme family can act on short-chain
    alkanes as well, so the true substrate is unknown without biochemistry.

## Respiration and fermentation: the heterotrophic majority

Most of the game's microbes are chemoorganoheterotrophs. Their core machinery is visible in module counts across the
939 MAGs. The glycolysis core module is complete in 158 freshwater and 374 marine MAGs (and at least two-thirds
complete in 266 and 502). The complete TCA cycle module is at least two-thirds complete in 144 and 506. F-type ATP
synthase is complete in 200 and 453. The marine heterotrophs, many of them fast-growing Gammaproteobacteria and
Rhodobacteraceae, generally carry more complete central pathways than the freshwater set, where small,
streamlined genomes (Chapter 6) are common.

Aerobic respiration passes electrons from NADH dehydrogenase (Complex I) through quinones to a terminal oxidase. The
choice of oxidase is informative. The low-affinity aa₃-type cytochrome c oxidase suits fully oxygenated water; the
high-affinity cbb₃-type oxidase (complete in 14 freshwater and 163 marine MAGs) and cytochrome bd oxidase (53 and 136)
allow respiration at nanomolar oxygen, in particles, biofilms, sediments and the brine pockets of sea ice. When oxygen
runs out, facultative anaerobes switch to nitrate (Chapter 5).

[[term:fermentation]] generates ATP by substrate-level phosphorylation, balancing redox internally by dumping
electrons onto an organic end product (lactate, ethanol, acetate, formate). KEGG-Decoder finds a complete pathway from
acetate or ethanol to acetaldehyde in 57 freshwater and 476 marine MAGs, and lactate fermentation in 9 and 28. In
oxygenated plankton, these genes probably serve overflow metabolism, life in anoxic microzones of marine snow or bloom
aggregates, or survival in the dark winter rather than a fermentative lifestyle; the genomes alone cannot say.

Finally, heterotrophs differ in *what* they eat. Some specialize in small labile molecules (amino acids, sugars,
osmolytes such as DMSP), others in polymers. The game's [[term:decomposers]] carry suites of peptidases and
carbohydrate-active enzymes; the median MAG has about 55 to 60 CAZyme genes in its top families. How these polymer
specialists divide up an algal bloom is a story for Chapter 6.

!!! curriculum "Manitoba curriculum"
    **K–4.** Grade 2 SCI.2.E.8: plants "capture energy from the Sun to produce and store their own food. Include:
    chlorophyll, sunlight"; legacy 3-1-05 ("a plant uses the Sun's energy to make its own food"). Cyanobacteria such
    as *Planktothrix* are the microbial version, and the rhodopsin carriers are a good "not every sun-user is a
    plant" extension.
    **Grades 5–8.** Grade 7 SCI.7.E.18 photosynthesis ("energy, chlorophyll, glucose") and SCI.7.E.20 producers
    (autotrophs), consumers (heterotrophs) and decomposers; legacy 7-1-08 compares photosynthesis with cellular
    respiration, and 7-1-12 includes micro-organisms as decomposers. Grade 8 SCI.8.E.16 revisits photosynthesis and
    SCI.8.E.22 lists cellular respiration under homeostasis. Photoheterotrophs are a useful challenge to the strict
    autotroph/heterotroph split.
    **Grades 9–12.** Grade 9 SCI.9.E.4 (atoms and elements) is a hook for the elements chemolithotrophs use (N, S,
    Fe). Grade 10 SCI.10.E.14 (climate change, "greenhouse gas emissions, carbon cycling") fits methanotrophs and
    CO₂ fixation. Biology 11 B11-3-13 compares cellular, internal and external respiration. Grade 12 Chemistry's
    electrochemistry topic connects to the redox tower (outcome codes not extracted in our notes).

!!! try "Try it in the game"
    Open [[slide:sea-d]] and then [[slide:sea-c]] and compare how many microbes on each carry the 🌈 light-powered
    pump chip. Then open the card of [[mag:sea-binette_209]]: why might a cell in sea ice, under months of
    continuous summer light, carry two different rhodopsins? Ask it in the chat, then check its answer against the
    genes listed in this chapter.

!!! think "Think about it"
    [[mag:sea-binette_202]] makes up 39% of the microbes drawn on [[slide:sea-g]]. Name two different electron donors
    its genome suggests it could use, explain why its nitrate reductase is read as assimilatory rather than
    respiratory, and say what measurement would tell you which donor and acceptor it actually used in the tanks.

## Check your understanding

1. Classify each of the following by energy source, electron donor and carbon source: a cyanobacterium; an aerobic
   anoxygenic phototroph growing on amino acids; *Nitrosopumilus*; a proteorhodopsin-containing flavobacterium.
2. Why does the game's rule for a "light-powered pump" exclude heliorhodopsins? What experiment showed that
   proteorhodopsin alone can power ATP synthesis?
3. Explain why only two of 604 marine MAGs trigger the oxygenic marker rule (one of them doubtful), although the Arctic Ocean has strong seasonal
   primary production. Give two separate reasons, one biological and one methodological.
4. A MAG in an order of methanotrophs carries a copper-membrane monooxygenase. List two pieces of genomic evidence
   that would make you doubt it oxidizes methane.
5. Why is a cbb₃-type or bd-type terminal oxidase a clue to a cell's habitat?
6. The SAR11 MAG [[mag:dastool-maxbin_001]] lacks a rhodopsin. Estimate how likely this is to be a gap in the MAG
   rather than in the organism, and say what extra data would settle it.

## References

- Aramaki T, Blanc-Mathieu R, Endo H, et al. (2020). KofamKOALA: KEGG Ortholog assignment based on profile HMM and adaptive score threshold. *Bioinformatics* 36(7):2251-2252. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
- Bastviken D, Tranvik LJ, Downing JA, et al. (2011). Freshwater methane emissions offset the continental carbon sink. *Science* 331(6013):50. [doi:10.1126/science.1196808](https://doi.org/10.1126/science.1196808)
- Béjà O, Aravind L, Koonin EV, et al. (2000). Bacterial rhodopsin: evidence for a new type of phototrophy in the sea. *Science* 289(5486):1902-1906. [doi:10.1126/science.289.5486.1902](https://doi.org/10.1126/science.289.5486.1902)
- Daims H, Lebedeva EV, Pjevac P, et al. (2015). Complete nitrification by *Nitrospira* bacteria. *Nature* 528(7583):504-509. [doi:10.1038/nature16461](https://doi.org/10.1038/nature16461)
- Dyksterhouse SE, Gray JP, Herwig RP, et al. (1995). *Cycloclasticus pugetii* gen. nov., sp. nov., an aromatic hydrocarbon-degrading bacterium from marine sediments. *Int J Syst Bacteriol* 45(1):116-123. [doi:10.1099/00207713-45-1-116](https://doi.org/10.1099/00207713-45-1-116)
- Gómez-Consarnau L, González JM, Coll-Lladó M, et al. (2007). Light stimulates growth of proteorhodopsin-containing marine Flavobacteria. *Nature* 445(7124):210-213. [doi:10.1038/nature05381](https://doi.org/10.1038/nature05381)
- Graham ED, Heidelberg JF, Tully BJ (2018). Potential for primary productivity in a globally-distributed bacterial phototroph. *ISME J* 12(7):1861-1866. [doi:10.1038/s41396-018-0091-3](https://doi.org/10.1038/s41396-018-0091-3)
- Jacquemot L, Vigneron A, Tremblay JÉ, et al. (2022). Contrasting sea ice conditions shape microbial food webs in Hudson Bay (Canadian Arctic). *ISME Commun* 2(1):104. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
- Kanehisa M, Furumichi M, Sato Y, et al. (2023). KEGG for taxonomy-based analysis of pathways and genomes. *Nucleic Acids Res* 51(D1):D587-D592. [doi:10.1093/nar/gkac963](https://doi.org/10.1093/nar/gkac963)
- Karlicki M, Antonowicz S, Karnkowska A (2022). Tiara: deep learning-based classification system for eukaryotic sequences. *Bioinformatics* 38(2):344-350. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
- Kolber ZS, Van Dover CL, Niederman RA, et al. (2000). Bacterial photosynthesis in surface waters of the open ocean. *Nature* 407(6801):177-179. [doi:10.1038/35025044](https://doi.org/10.1038/35025044)
- Kolber ZS, Plumley FG, Lang AS, et al. (2001). Contribution of aerobic photoheterotrophic bacteria to the carbon cycle in the ocean. *Science* 292(5526):2492-2495. [doi:10.1126/science.1059707](https://doi.org/10.1126/science.1059707)
- Könneke M, Bernhard AE, de la Torre JR, et al. (2005). Isolation of an autotrophic ammonia-oxidizing marine archaeon. *Nature* 437(7058):543-546. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
- Martinez A, Bradley AS, Waldbauer JR, et al. (2007). Proteorhodopsin photosystem gene expression enables photophosphorylation in a heterologous host. *Proc Natl Acad Sci U S A* 104(13):5590-5595. [doi:10.1073/pnas.0611470104](https://doi.org/10.1073/pnas.0611470104)
- Pushkarev A, Inoue K, Larom S, et al. (2018). A distinct abundant group of microbial rhodopsins discovered using functional metagenomics. *Nature* 558(7711):595-599. [doi:10.1038/s41586-018-0225-9](https://doi.org/10.1038/s41586-018-0225-9)
- Schwengers O, Jelonek L, Dieckmann MA, et al. (2021). Bakta: rapid and standardized annotation of bacterial genomes via alignment-free sequence identification. *Microb Genom* 7(11). [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
- van Kessel MA, Speth DR, Albertsen M, et al. (2015). Complete nitrification by a single microorganism. *Nature* 528(7583):555-559. [doi:10.1038/nature16459](https://doi.org/10.1038/nature16459)

[^bakta]: Schwengers et al. (2021). *Microb Genom*. [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
[^kofam]: Aramaki et al. (2020). *Bioinformatics*. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
[^kegg]: Kanehisa et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkac963](https://doi.org/10.1093/nar/gkac963)
[^kdecoder]: Graham et al. (2018). *ISME J*. [doi:10.1038/s41396-018-0091-3](https://doi.org/10.1038/s41396-018-0091-3)
[^jacquemot2022]: Jacquemot et al. (2022). *ISME Commun*. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
[^tiara]: Karlicki et al. (2022). *Bioinformatics*. [doi:10.1093/bioinformatics/btab672](https://doi.org/10.1093/bioinformatics/btab672)
[^kolber2000]: Kolber et al. (2000). *Nature*. [doi:10.1038/35025044](https://doi.org/10.1038/35025044)
[^kolber2001]: Kolber et al. (2001). *Science*. [doi:10.1126/science.1059707](https://doi.org/10.1126/science.1059707)
[^beja2000]: Béjà et al. (2000). *Science*. [doi:10.1126/science.289.5486.1902](https://doi.org/10.1126/science.289.5486.1902)
[^gomez2007]: Gómez-Consarnau et al. (2007). *Nature*. [doi:10.1038/nature05381](https://doi.org/10.1038/nature05381)
[^martinez2007]: Martinez et al. (2007). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.0611470104](https://doi.org/10.1073/pnas.0611470104)
[^pushkarev2018]: Pushkarev et al. (2018). *Nature*. [doi:10.1038/s41586-018-0225-9](https://doi.org/10.1038/s41586-018-0225-9)
[^konneke2005]: Könneke et al. (2005). *Nature*. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
[^daims2015]: Daims et al. (2015). *Nature*. [doi:10.1038/nature16461](https://doi.org/10.1038/nature16461)
[^vankessel2015]: van Kessel et al. (2015). *Nature*. [doi:10.1038/nature16459](https://doi.org/10.1038/nature16459)
[^bastviken2011]: Bastviken et al. (2011). *Science*. [doi:10.1126/science.1196808](https://doi.org/10.1126/science.1196808)
[^dyksterhouse1995]: Dyksterhouse et al. (1995). *Int J Syst Bacteriol*. [doi:10.1099/00207713-45-1-116](https://doi.org/10.1099/00207713-45-1-116)
