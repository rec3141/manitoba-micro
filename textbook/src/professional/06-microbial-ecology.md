---
title: Microbial ecology
chapter: 6
curriculum: [SCI.1.E.8, SCI.4.E.13, SCI.4.E.14, 4-1-10, 4-1-17, SCI.7.E.17, SCI.7.E.19, SCI.7.E.21, 7-1-02, SCI.7.D.3, SCI.8.E.6, SCI.10.E.20, S2-1-04, B12-4-01, B12-5-03]
---

# Microbial ecology

A millilitre of lake or sea water typically holds around a million prokaryotic cells and ten times as many virus
particles, together with thousands of protists and a few hundred algal cells. These organisms compete for the same
dissolved nutrients, eat one another, infect one another, trade metabolites and attach to the same particles. Microbial
ecology asks how such communities are assembled, why some members dominate, and how their interactions add up to the
ecosystem processes of Chapters 4 and 5. This chapter uses the game's twelve slides as natural experiments: each slide is
the average community of a cluster of similar water samples, so differences between slides are differences between
habitats.

## Communities and dominance

Each slide is built by clustering samples on Hellinger-transformed relative abundances[^legendre2001] with Ward's
minimum-variance linkage[^ward1963], averaging the samples within a cluster, and keeping the MAGs that make up the
top 95% of that average (Chapter 12 gives the details). The number of MAGs needed to reach 95% is itself an ecological
statistic, a crude inverse of dominance. It ranges from 49 on the December Churchill slide of the freshwater data set
([[slide:group-e]]) and 76 in the prairie bloom lakes ([[slide:group-d]]) to 200 in the oil-spill tanks
([[slide:sea-b]]) and 206 on the Hudson Bay coast ([[slide:sea-c]]).

Like almost all microbial communities, these have steep rank-abundance curves: a few populations make up a large
share and a long tail makes up the rest. The extremes are telling. The freshwater SAR11 bacterium
[[mag:dastool-maxbin_001]] makes up 27% of [[slide:group-b]] and 30% of [[slide:group-e]]. The actinobacterium
[[mag:sea-binette_209]] makes up 31% of the High Arctic sea-ice slide ([[slide:sea-d]]). The *Sulfurimonas*
[[mag:sea-binette_202]] makes up 39% of the 2025 oil-spill tank slide ([[slide:sea-g]]). Such dominance means that
the "average" trait of a slide is often the trait of one organism.

Phylum composition shifts with habitat. Weighted by abundance, Pseudomonadota make up 63 to 77% of the Churchill
tank and Hudson Bay coast slides ([[slide:sea-a]], [[slide:sea-b]], [[slide:sea-c]]), while Bacteroidota make up
54% of the prairie bloom lakes and 56% of the Arctic green layer ([[slide:sea-e]]), and Actinomycetota make up
22 to 30% of the large-lake slides ([[slide:group-a]], [[slide:group-b]]) and 38% of the sea-ice slide. The number of
phyla per slide varies from 4 (sea ice) to 12 in the deep Arctic Ocean (plus two bins unclassified at phylum level)
and 13 in the Winnipeg rivers, echoing the familiar result that
nutrient-rich, physically mixed habitats such as rivers support broader phylogenetic diversity than extreme ones such as
sea ice.

!!! caveat "Caveat: shares, not counts"
    All of these numbers are relative. If a bloom doubles the number of Bacteroidota cells in a litre, every other
    group's share falls even if its absolute abundance is unchanged. Relative abundances are compositional data:
    they sum to one, so they are not independent, and correlations between them can be spurious. Differential
    abundance methods that account for this exist[^weiss2017][^lin2020], and absolute abundances can be recovered by
    combining sequencing with cell counts[^props2017]. The game shows proportions only. Depth-based abundances also
    weight each genome copy equally, so they approximate cell proportions only if genome copy number per cell is
    similar across taxa.

## Oligotrophs, copiotrophs and genome streamlining

Aquatic bacteria fall along a spectrum from [[term:oligotroph]]s, which grow slowly but efficiently at nanomolar
substrate concentrations, to [[term:copiotroph]]s, which grow fast when substrates are abundant and survive lean times
in a dormant or attached state. Oligotrophs tend to have small cells and small, streamlined genomes with few paralogues,
few regulatory genes and short intergenic spacers. The archetype is the marine SAR11 clade, which accounts for about a
third of surface-ocean cells[^morris2002]; its first cultured member, *Pelagibacter ubique*[^rappe2002], has the
smallest genome known for a free-living cell yet complete pathways for all 20 amino acids[^giovannoni2005]. The
freshwater SAR11 lineage LD12 was cultured in 2018[^henson2018], and the acI Actinobacteria (Nanopelagicales) are
similarly streamlined freshwater dominants[^neuenschwander2018].

The game's data show the pattern at the community scale. Comparing the abundance-weighted mean MAG size of each slide
with the unweighted mean (all MAGs counted once) separates two kinds of habitat. On the lake and Churchill slides,
abundant genomes are small: 1.98 versus 2.59 Mb on [[slide:group-a]], 1.93 versus 2.72 Mb on [[slide:group-b]], and
1.69 versus 2.39 Mb on [[slide:group-e]]. In the prairie bloom lakes and on the Hudson Bay coast the reverse holds
(3.55 versus 3.16 Mb, and 3.40 versus 2.73 Mb), as expected where large blooms or coastal inputs supply abundant organic
matter to copiotrophs. [[mag:dastool-maxbin_001]], the LD12 member that dominates the large lakes, has a 0.93 Mb MAG
encoding 1,103 proteins at 29% GC.

Why lose genes? The Black Queen hypothesis proposes that when a function is "leaky" (its product diffuses out of the
cell and benefits neighbours, as with hydrogen peroxide detoxification or vitamin synthesis), selection favours cells
that stop performing it, until the last providers are protected because the function can no longer be lost from the
community[^bqh2012]. Streamlining thus creates dependencies, a theme we return to below.

!!! caveat "Caveat: MAG size is not genome size"
    The sizes above are assembled MAG lengths. A MAG that is 87% complete is missing roughly 13% of its genome, and
    contamination adds sequence. For streamlined, low-GC, microdiverse populations such as LD12 and acI, assembly and
    binning also tend to break or drop variable regions. Comparisons between slides are fair only if these biases are
    similar across slides, which is plausible but not guaranteed.

Dominance at the level of a genome hides diversity below it. Freshwater *Polynucleobacter* strains that are nearly
identical in 16S rRNA sequence can be completely ecologically isolated and represent distinct species[^hahn2016], and
populations of acI Actinobacteria in a single lake that are genetically distinct can have different seasonal
dynamics[^garcia2018]. A single game MAG such as the Lake Winnipeg *Polynucleobacter* [[mag:dastool-vamb_108]] is
best understood as a consensus of a population cloud, not a clone.

## The microbial loop

In the classical food chain, algae are eaten by zooplankton and zooplankton by fish. A large fraction of primary
production does not take this route: it is released as dissolved organic matter (DOM) by exudation, cell lysis and
"sloppy feeding". Heterotrophic bacteria and archaea take up dissolved organic compounds: autoradiography combined
with FISH showed that marine planktonic archaea, like bacteria, take up dissolved amino acids at natural nanomolar
concentrations[^ouverney2000]. The [[term:microbial loop]], a concept set out by Azam and colleagues in a synthesis
of water-column measurements[^azam1983], describes how these heterotrophs take up DOM, turning it back into particulate biomass, which is then grazed by heterotrophic nanoflagellates
and ciliates, which are in turn eaten by larger zooplankton. Through the loop, carbon that would otherwise be lost
returns to the food web, while much of it is respired along the way.

The game's genomes describe the bacterial step in detail. The large lakes are dominated by DOM scavengers with small
genomes and high-affinity transporters (SAR11, acI). The marine slides are rich in genomes with many
[[term:CAZymes]] (carbohydrate-active enzymes, annotated by dbCAN[^dbcan3] against the CAZy database[^cazy]) and
peptidases, which hydrolyze polymers outside the cell. Summed across all MAGs, the most frequent predicted substrates are
"host glycans" (the complex glycans of cell walls and mucilage), α-glucans such as starch and glycogen, β-glucans such as
laminarin, and chitin, the polymer of crustacean exoskeletons and diatom spines. The grazers that complete the loop
(nanoflagellates and ciliates) are eukaryotes and are not drawn in the game.

![The microbial loop and viral shunt: bacteria and archaea take up dissolved organics, and viral lysis of those cells returns their contents to the dissolved pool](figures/professional-06-microbial-loop.svg)

## Viruses: lysis, shunts and defence

Viruses are the most abundant biological entities in water. By lysing cells they divert carbon and nutrients from
grazers back to the DOM pool (the viral shunt), and because transmission depends on host density, they
preferentially kill whichever host becomes most abundant. This density-dependent "kill the winner" dynamic can
maintain coexistence of many competitors that would otherwise be reduced to the single best competitor[^thingstad2000].
It offers one explanation for why dominance like that of [[mag:sea-binette_202]] on [[slide:sea-g]] tends to be
transient.

Hosts defend themselves. [[term:CRISPR]]–Cas systems store short sequences ("spacers") from past infections and use
them to cut matching viral DNA, an adaptive immune system first demonstrated experimentally in *Streptococcus
thermophilus*[^barrangou2007]. In the game, 66 MAGs (32 freshwater, 34 marine) meet the CRISPR rule (at least two Bakta
CRISPR features), and 109 carry at least one Cas protein. CRISPR carriers have a median MAG size of 4.7 Mb, against
2.8 Mb for all MAGs: the system is more common in large-genome, bloom-forming or particle-associated bacteria such as
the *Planktothrix* [[mag:dastool-vamb_534]] (20 CRISPR features) than in streamlined oligotrophs, which may rely instead
on sheer population size and surface-receptor variation. Prophage remnants are everywhere: more than 600 of the 939 MAGs carry at
least one phage-related protein (integrases, portal, tail and holin proteins).

The viruses themselves are absent from the game by design. geNomad[^genomad] identified viral contigs in the
metagenomes, and any bin with half or more of its DNA on viral contigs was removed before slides were built. This
matters because CheckM2 can score phage and giant-virus bins as "complete" genomes (50.5 to 87.1% here, median 61%); 79 marine Binette bins
were viral and would otherwise have passed. Giant viruses, with genomes over a megabase and many translation-system
genes[^schulz2017], blur the line further, and some are integrated into algal genomes[^moniruzzaman2020]. Giant-virus
contigs also look eukaryotic to Tiara, which is why the viral screen runs before the eukaryote screen.

## Predators and parasites among the prokaryotes

Some bacteria prey on other bacteria. *Bdellovibrio* enters the periplasm of Gram-negative cells, consumes them from
within and divides inside the empty shell. The game has ten freshwater MAGs from Bdellovibrionota and related GTDB phyla.
[[mag:dastool-semibin_057]] (Bdellovibrionota_C, family OMII01) is 89% complete, ranks 40th on [[slide:group-a]] and
carries a complete flagellar gene set, but 3,267 of its 3,692 proteins (88%) have no known function. GTDB places
Bdellovibrionota_C apart from the phylum containing *Bdellovibrio*, and whether this lineage is predatory is unknown:
phylogenetic proximity to predators is a hypothesis, not a phenotype.

The candidate phyla radiation (Patescibacteriota) is a vast group of bacteria with tiny cells and reduced genomes that
lack many biosynthetic pathways[^brown2015]; cryo-electron microscopy shows that their cells are among the smallest known[^luef2015], and
most are thought to be episymbionts or parasites of other microbes. The marine MAG [[mag:sea-binette_904]] (*Minusculum*, family
Phycocordibacteraceae) is a complete, circular-quality example: a single 639 kb contig, 99% complete, encoding 730
proteins, with an F-type ATPase but no TCA cycle or respiratory chain. Its host on the Hudson Bay coast is unknown.

## Partners: the phycosphere and shared vitamins

The [[term:phycosphere]] is the microenvironment around an algal cell, enriched in exudates, where bacteria and algae
interact intimately. In a model system, a *Sulfitobacter* species promoted diatom cell division by secreting the
auxin indole-3-acetic acid, made from tryptophan supplied by the diatom, and received organic carbon and sulfur in
return[^amin2015]. The game's [[mag:sea-binette_250]], also a *Sulfitobacter*, is the second most abundant microbe of the
Churchill sea-ice tanks (11.1% of [[slide:sea-a]]). Its 99.96%-complete genome carries a complete tryptophan
biosynthesis pathway, an auxin efflux carrier, complete DMSP demethylation and 88% of KEGG-Decoder's cobalamin
biosynthesis function. These genes are consistent with a phycosphere lifestyle; whether it signals to algae in the tanks
is untested.

[[term:Vitamin B12]] (cobalamin) is a cofactor that many algae need but cannot make. Its synthesis requires about 30
enzymes and is found only in some bacteria and archaea. Algae can obtain B12 from bacteria in a mutualism in which the
bacteria receive fixed carbon[^croft2005]. In the game, the anaerobic cobalamin pathway module is complete in 16 marine
MAGs, mostly Rhodobacteraceae, and in no freshwater MAG, and at least two-thirds complete in 97 and 8. The great
majority of the community, including most dominants, cannot make B12 and must take it up. This makes B12 a currency of
the Black Queen economy: a few providers supply a community of consumers.

## Polymer specialists and bloom succession

When a phytoplankton bloom develops and decays, it releases a predictable sequence of substrates, and bacterial
populations follow it. Time-series metagenomics and metaproteomics of a North Sea spring bloom showed a succession of
Bacteroidota and Gammaproteobacteria clades, each expressing a distinct set of glycoside hydrolases, transporters and
peptidases as the substrate pool changed[^teeling2012]. Bacteroidota are the polymer specialists of this system: they
bind polysaccharides at the cell surface, cut them into oligomers and import them, minimizing loss to competitors.

[[mag:sea-binette_384]], a *Polaribacter* (Flavobacteriaceae), is the most abundant microbe of both the Arctic green layer
(9.0% of [[slide:sea-e]]) and the deep Arctic (13.6% of [[slide:sea-f]]). Its genome carries 80 CAZyme genes in its top
families, including predicted β-glucanases, xylanases, an alginate lyase and a chitinase, 12 gliding-motility genes and
a proteorhodopsin. That profile fits a cell that glides over algal aggregates as they form at the subsurface
chlorophyll maximum and sink into deeper water. On land-locked bloom lakes the equivalent role is played by
[[mag:dastool-metabat_6681]] (Saprospiraceae), the top microbe of [[slide:group-d]], with 103 CAZyme genes, dozens of
peptidases and gliding machinery. Both are drawn in the game as gliders, because the `genotype()` rule calls any MAG
with at least three Bakta gliding genes a glider, and drops the flagellum for gliding Bacteroidota.

## Biofilms, particles and surfaces

Much of aquatic microbial activity happens on surfaces: sinking aggregates of algae, detritus and mucus (marine and
lake snow), sediment grains, ice crystals and the walls of the sea-ice tanks themselves. Particles are hot spots of
hydrolysis and growth and, in their interior, of low oxygen, which permits denitrification and even sulfate reduction
in otherwise oxic water. Genomic signatures of attached lifestyles include adhesion pili, gliding machinery, chemotaxis
toward particles and high-affinity terminal oxidases. Pili meet the game's rule (at least three pilus KOs or six Bakta
pilus products) in 104 freshwater and 270 marine MAGs; gliding in 85 and 171. Biofilm communities are physically
structured, so interactions such as cross-feeding and quorum sensing are more likely there than among free-living cells.

## Seasons and ice

Manitoba's waters are ice-covered for five months or more of the year, and the marine sites for longer. Ice changes
everything at once: light falls, temperature stabilizes near 0 °C, wind mixing stops, and the water beneath becomes
stratified by salinity in the sea or by temperature in lakes. The density maximum of fresh water at 4 °C means
that lakes freeze from the top and remain liquid beneath, where life continues.

Microbial communities persist through winter in sea ice: bacterial and archaeal communities were followed through an
Arctic winter in first-year ice, where brine temperatures and salinities reach extremes, and persisted rather than
collapsing[^collins2010]. Under the ice of a subarctic river flowing into Hudson Bay,
winter communities were taxonomically diverse and metabolically versatile, including phototrophic and aromatic
degradation capacities[^blais2024]. In Hudson Bay itself, ice-covered and open-water conditions supported distinct
food webs, picophytoplankton-based under ice and larger-phytoplankton-based in open water[^jacquemot2022]. At the end of
the season, ice algae can sink en masse; in the record-low ice year of 2012, algal aggregates released from melting
ice covered parts of the deep Arctic sea floor[^boetius2013].

The game captures several of these states. [[slide:group-e]] is a December community from Churchill, dominated by the
freshwater SAR11 [[mag:dastool-maxbin_001]] (30%); why a freshwater clade dominates samples taken on the Hudson
Bay coast is one of the questions Chapter 9 takes up.
[[slide:sea-a]] samples seawater and ice from the outdoor tanks at the Churchill Marine Observatory, and
[[slide:sea-d]] is High Arctic sea ice, dominated by a rhodopsin-carrying actinobacterium. The ice-associated genomes
have adaptations that can be read in their annotations, such as cold-shock proteins and the gas vesicles of the sea-ice *Octadecabacter* [[mag:sea-dastool-metabat_11623]].

!!! curriculum "Manitoba curriculum"
    **K–4.** SCI.1.E.8, how seasonal changes affect living organisms (a lake under ice); SCI.4.E.13, "every living
    organism has adapted to survive in a specific habitat"; SCI.4.E.14 and legacy 4-1-10/11, food chains and food
    webs, where microbes are producers, consumers and decomposers. Legacy 4-1-17, "how traditional knowledge
    contributes to our understanding of plant and animal populations", invites a respectful discussion of seasonal
    knowledge of lakes and ice, ideally with a local Knowledge Keeper.
    **Grades 5–8.** SCI.7.E.17 (self-sustaining ecosystem: habitat, population, community), SCI.7.E.19 (energy
    transfer in food webs) and SCI.7.E.21 (competition for resources); legacy 7-1-02, ecosystems "that range from
    the microscopic to the entire biosphere". SCI.7.D.3, "models are metaphorical representations of phenomena",
    applies to the slides themselves, which are cluster averages, not photographs. SCI.8.E.6 (density of ice versus
    liquid water) explains why lakes freeze from the top.
    **Grades 9–12.** SCI.10.E.20 resilient ecosystems, food webs, biodiversity and carrying capacity; legacy S2-1-04
    to S2-1-06 (carrying capacity, limiting factors, population graphs) can be reframed with "kill the winner".
    Biology 12 B12-4-01 (ecosystem, species and genetic diversity) and B12-5-03 (tools to monitor biodiversity) are
    natural homes for metagenomic community profiles.

!!! try "Try it in the game"
    Open [[slide:group-b]] and [[slide:group-d]] and list the five most abundant microbes on each. Open their cards
    and note their genome sizes and chips. Do the large-lake dominants look like oligotrophs or copiotrophs? Then ask
    [[mag:sea-binette_384]] in the chat what it eats and how it moves, and compare its answer with the CAZymes listed
    in this chapter.

!!! think "Think about it"
    [[mag:sea-binette_202]] makes up 9% of one oil-spill tank slide and 39% of the next year's. Propose two
    ecological mechanisms that could end such dominance, and say what data (for example a time series, viral
    metagenomes or cell counts) would let you tell them apart.

## Check your understanding

1. What does the number of MAGs needed to reach 95% of a slide's abundance tell you, and why is it only a crude
   measure of diversity?
2. Explain why the abundance-weighted mean genome size is smaller than the unweighted mean on [[slide:group-a]] but
   larger on [[slide:group-d]].
3. State the Black Queen hypothesis and give an example of a leaky function from this chapter.
4. Describe the microbial loop and the viral shunt. Which parts of each are represented by the game's genomes?
5. Why were viral bins removed before the slides were built, and why does the viral screen run before the eukaryote
   screen?
6. A MAG belongs to a phylum related to *Bdellovibrio* and has a complete flagellum. Is it a predator? What evidence
   would you look for?

## References

- Amin SA, Hmelo LR, van Tol HM, et al. (2015). Interaction and signalling between a cosmopolitan phytoplankton and associated bacteria. *Nature* 522(7554):98-101. [doi:10.1038/nature14488](https://doi.org/10.1038/nature14488)
- Azam F, Fenchel T, Field JG, et al. (1983). The ecological role of water-column microbes in the sea. *Mar Ecol Prog Ser* 10:257-263. [doi:10.3354/meps010257](https://doi.org/10.3354/meps010257)
- Barrangou R, Fremaux C, Deveau H, et al. (2007). CRISPR provides acquired resistance against viruses in prokaryotes. *Science* 315(5819):1709-1712. [doi:10.1126/science.1138140](https://doi.org/10.1126/science.1138140)
- Blais M-A, Vincent WF, Vigneron A, et al. (2024). Diverse winter communities and biogeochemical cycling potential in the under-ice microbial plankton of a subarctic river-to-sea continuum. *Microbiol Spectr* 12(5):e0416023. [doi:10.1128/spectrum.04160-23](https://doi.org/10.1128/spectrum.04160-23)
- Boetius A, Albrecht S, Bakker K, et al. (2013). Export of algal biomass from the melting Arctic sea ice. *Science* 339(6126):1430-1432. [doi:10.1126/science.1231346](https://doi.org/10.1126/science.1231346)
- Brown CT, Hug LA, Thomas BC, et al. (2015). Unusual biology across a group comprising more than 15% of domain Bacteria. *Nature* 523(7559):208-211. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
- Camargo AP, Roux S, Schulz F, et al. (2024). Identification of mobile genetic elements with geNomad. *Nat Biotechnol* 42(8):1303-1312. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
- Collins RE, Rocap G, Deming JW (2010). Persistence of bacterial and archaeal communities in sea ice through an Arctic winter. *Environ Microbiol* 12(7):1828-1841. [doi:10.1111/j.1462-2920.2010.02179.x](https://doi.org/10.1111/j.1462-2920.2010.02179.x)
- Croft MT, Lawrence AD, Raux-Deery E, et al. (2005). Algae acquire vitamin B12 through a symbiotic relationship with bacteria. *Nature* 438(7064):90-93. [doi:10.1038/nature04056](https://doi.org/10.1038/nature04056)
- Drula E, Garron ML, Dogan S, et al. (2022). The carbohydrate-active enzyme database: functions and literature. *Nucleic Acids Res* 50(D1):D571-D577. [doi:10.1093/nar/gkab1045](https://doi.org/10.1093/nar/gkab1045)
- Garcia SL, Stevens SLR, Crary B, et al. (2018). Contrasting patterns of genome-level diversity across distinct co-occurring bacterial populations. *ISME J* 12(3):742-755. [doi:10.1038/s41396-017-0001-0](https://doi.org/10.1038/s41396-017-0001-0)
- Giovannoni SJ, Tripp HJ, Givan S, et al. (2005). Genome streamlining in a cosmopolitan oceanic bacterium. *Science* 309(5738):1242-1245. [doi:10.1126/science.1114057](https://doi.org/10.1126/science.1114057)
- Hahn MW, Jezberová J, Koll U, et al. (2016). Complete ecological isolation and cryptic diversity in *Polynucleobacter* bacteria not resolved by 16S rRNA gene sequences. *ISME J* 10(7):1642-1655. [doi:10.1038/ismej.2015.237](https://doi.org/10.1038/ismej.2015.237)
- Henson MW, Lanclos VC, Faircloth BC, et al. (2018). Cultivation and genomics of the first freshwater SAR11 (LD12) isolate. *ISME J* 12(7):1846-1860. [doi:10.1038/s41396-018-0092-2](https://doi.org/10.1038/s41396-018-0092-2)
- Jacquemot L, Vigneron A, Tremblay JÉ, et al. (2022). Contrasting sea ice conditions shape microbial food webs in Hudson Bay (Canadian Arctic). *ISME Commun* 2(1):104. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
- Legendre P, Gallagher ED (2001). Ecologically meaningful transformations for ordination of species data. *Oecologia* 129(2):271-280. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
- Lin H, Peddada SD (2020). Analysis of compositions of microbiomes with bias correction. *Nat Commun* 11(1):3514. [doi:10.1038/s41467-020-17041-7](https://doi.org/10.1038/s41467-020-17041-7)
- Luef B, Frischkorn KR, Wrighton KC, et al. (2015). Diverse uncultivated ultra-small bacterial cells in groundwater. *Nat Commun* 6:6372. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
- Moniruzzaman M, Weinheimer AR, Martinez-Gutierrez CA, et al. (2020). Widespread endogenization of giant viruses shapes genomes of green algae. *Nature* 588(7836):141-145. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
- Morris JJ, Lenski RE, Zinser ER (2012). The Black Queen Hypothesis: evolution of dependencies through adaptive gene loss. *mBio* 3(2):e00036-12. [doi:10.1128/mBio.00036-12](https://doi.org/10.1128/mBio.00036-12)
- Morris RM, Rappé MS, Connon SA, et al. (2002). SAR11 clade dominates ocean surface bacterioplankton communities. *Nature* 420(6917):806-810. [doi:10.1038/nature01240](https://doi.org/10.1038/nature01240)
- Neuenschwander SM, Ghai R, Pernthaler J, et al. (2018). Microdiversification in genome-streamlined ubiquitous freshwater Actinobacteria. *ISME J* 12(1):185-198. [doi:10.1038/ismej.2017.156](https://doi.org/10.1038/ismej.2017.156)
- Ouverney CC, Fuhrman JA (2000). Marine planktonic archaea take up amino acids. *Appl Environ Microbiol* 66(11):4829-4833. [doi:10.1128/AEM.66.11.4829-4833.2000](https://doi.org/10.1128/AEM.66.11.4829-4833.2000)
- Props R, Kerckhof FM, Rubbens P, et al. (2017). Absolute quantification of microbial taxon abundances. *ISME J* 11(2):584-587. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
- Rappé MS, Connon SA, Vergin KL, et al. (2002). Cultivation of the ubiquitous SAR11 marine bacterioplankton clade. *Nature* 418(6898):630-633. [doi:10.1038/nature00917](https://doi.org/10.1038/nature00917)
- Schulz F, Yutin N, Ivanova NN, et al. (2017). Giant viruses with an expanded complement of translation system components. *Science* 356(6333):82-85. [doi:10.1126/science.aal4657](https://doi.org/10.1126/science.aal4657)
- Teeling H, Fuchs BM, Becher D, et al. (2012). Substrate-controlled succession of marine bacterioplankton populations induced by a phytoplankton bloom. *Science* 336(6081):608-611. [doi:10.1126/science.1218344](https://doi.org/10.1126/science.1218344)
- Thingstad TF (2000). Elements of a theory for the mechanisms controlling abundance, diversity, and biogeochemical role of lytic bacterial viruses in aquatic systems. *Limnol Oceanogr* 45(6):1320-1328. [doi:10.4319/lo.2000.45.6.1320](https://doi.org/10.4319/lo.2000.45.6.1320)
- Ward JH (1963). Hierarchical grouping to optimize an objective function. *J Am Stat Assoc* 58(301):236-244. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
- Weiss S, Xu ZZ, Peddada S, et al. (2017). Normalization and microbial differential abundance strategies depend upon data characteristics. *Microbiome* 5(1):27. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)
- Zheng J, Ge Q, Yan Y, et al. (2023). dbCAN3: automated carbohydrate-active enzyme and substrate annotation. *Nucleic Acids Res* 51(W1):W115-W121. [doi:10.1093/nar/gkad328](https://doi.org/10.1093/nar/gkad328)

[^legendre2001]: Legendre & Gallagher (2001). *Oecologia*. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
[^ward1963]: Ward (1963). *J Am Stat Assoc*. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
[^weiss2017]: Weiss et al. (2017). *Microbiome*. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)
[^lin2020]: Lin & Peddada (2020). *Nat Commun*. [doi:10.1038/s41467-020-17041-7](https://doi.org/10.1038/s41467-020-17041-7)
[^props2017]: Props et al. (2017). *ISME J*. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
[^morris2002]: Morris et al. (2002). *Nature*. [doi:10.1038/nature01240](https://doi.org/10.1038/nature01240)
[^rappe2002]: Rappé et al. (2002). *Nature*. [doi:10.1038/nature00917](https://doi.org/10.1038/nature00917)
[^giovannoni2005]: Giovannoni et al. (2005). *Science*. [doi:10.1126/science.1114057](https://doi.org/10.1126/science.1114057)
[^henson2018]: Henson et al. (2018). *ISME J*. [doi:10.1038/s41396-018-0092-2](https://doi.org/10.1038/s41396-018-0092-2)
[^neuenschwander2018]: Neuenschwander et al. (2018). *ISME J*. [doi:10.1038/ismej.2017.156](https://doi.org/10.1038/ismej.2017.156)
[^bqh2012]: Morris, Lenski & Zinser (2012). *mBio*. [doi:10.1128/mBio.00036-12](https://doi.org/10.1128/mBio.00036-12)
[^hahn2016]: Hahn et al. (2016). *ISME J*. [doi:10.1038/ismej.2015.237](https://doi.org/10.1038/ismej.2015.237)
[^garcia2018]: Garcia et al. (2018). *ISME J*. [doi:10.1038/s41396-017-0001-0](https://doi.org/10.1038/s41396-017-0001-0)
[^azam1983]: Azam et al. (1983). *Mar Ecol Prog Ser*. [doi:10.3354/meps010257](https://doi.org/10.3354/meps010257)
[^dbcan3]: Zheng et al. (2023). *Nucleic Acids Res*. [doi:10.1093/nar/gkad328](https://doi.org/10.1093/nar/gkad328)
[^cazy]: Drula et al. (2022). *Nucleic Acids Res*. [doi:10.1093/nar/gkab1045](https://doi.org/10.1093/nar/gkab1045)
[^thingstad2000]: Thingstad (2000). *Limnol Oceanogr*. [doi:10.4319/lo.2000.45.6.1320](https://doi.org/10.4319/lo.2000.45.6.1320)
[^barrangou2007]: Barrangou et al. (2007). *Science*. [doi:10.1126/science.1138140](https://doi.org/10.1126/science.1138140)
[^genomad]: Camargo et al. (2024). *Nat Biotechnol*. [doi:10.1038/s41587-023-01953-y](https://doi.org/10.1038/s41587-023-01953-y)
[^schulz2017]: Schulz et al. (2017). *Science*. [doi:10.1126/science.aal4657](https://doi.org/10.1126/science.aal4657)
[^moniruzzaman2020]: Moniruzzaman et al. (2020). *Nature*. [doi:10.1038/s41586-020-2924-2](https://doi.org/10.1038/s41586-020-2924-2)
[^brown2015]: Brown et al. (2015). *Nature*. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
[^luef2015]: Luef et al. (2015). *Nat Commun*. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
[^amin2015]: Amin et al. (2015). *Nature*. [doi:10.1038/nature14488](https://doi.org/10.1038/nature14488)
[^croft2005]: Croft et al. (2005). *Nature*. [doi:10.1038/nature04056](https://doi.org/10.1038/nature04056)
[^teeling2012]: Teeling et al. (2012). *Science*. [doi:10.1126/science.1218344](https://doi.org/10.1126/science.1218344)
[^collins2010]: Collins et al. (2010). *Environ Microbiol*. [doi:10.1111/j.1462-2920.2010.02179.x](https://doi.org/10.1111/j.1462-2920.2010.02179.x)
[^blais2024]: Blais et al. (2024). *Microbiol Spectr*. [doi:10.1128/spectrum.04160-23](https://doi.org/10.1128/spectrum.04160-23)
[^jacquemot2022]: Jacquemot et al. (2022). *ISME Commun*. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
[^boetius2013]: Boetius et al. (2013). *Science*. [doi:10.1126/science.1231346](https://doi.org/10.1126/science.1231346)
[^ouverney2000]: Ouverney and Fuhrman (2000). *Appl Environ Microbiol*. [doi:10.1128/AEM.66.11.4829-4833.2000](https://doi.org/10.1128/AEM.66.11.4829-4833.2000)
