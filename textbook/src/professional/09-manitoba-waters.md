---
title: Manitoba's waters, slide by slide
chapter: 9
curriculum: [SCI.2.E.4, SCI.4.E.13, 4-1-07, SCI.8.E.6, 8-4-07, SCI.10.E.20, SCI.10.E.21, S2-1-08]
---

# Manitoba's waters, slide by slide

The twelve slides of Manitoba Micro are not hand-drawn habitats. Each is a statistical object: a cluster of water samples whose genome-resolved community profiles resemble one another, summarized as the mean profile of the cluster. Five slides come from the freshwater co-assembly (Lake Winnipeg, other Manitoba lakes, Winnipeg rivers, prairie bloom lakes, and Hudson Bay at Churchill). Seven come from the marine co-assembly (the Churchill sea-ice tanks with and without oil, the Hudson Bay coast, and three depth zones of a 2025 High Arctic cruise). This chapter explains how the slides were built, what each one shows, and what a slide can and cannot tell you about a real body of water.

## How a slide is made

### From depths to relative abundance

The input is a table of length-weighted mean read depth for each representative MAG in each sample (Chapter 7). The [[term:relative abundance]] of a MAG in a sample is its depth divided by the sum of depths of all MAGs in that sample. This treats depth as proportional to genome copies, and genome copies as proportional to cells (one genome per cell). Samples whose summed MAG depth is below 5 are dropped as too thin to profile, as are samples from excluded habitats (soil). Of 232 freshwater samples in the depth table, 137 ended up on the five freshwater slides. Of 276 marine samples, 234 ended up on the seven marine slides.

### Clustering

Samples were clustered by their community composition. Relative abundances were first [[term:Hellinger transformation|Hellinger-transformed]], that is, square-root transformed. Euclidean distance between Hellinger-transformed profiles is the Hellinger distance, which behaves well for species-abundance data: it does not treat shared absences as similarity, and it reduces the weight of dominant taxa without discarding abundance information[^legendre2001]. The transformed profiles were then grouped by [[term:hierarchical clustering]] with Ward's linkage, which at each step merges the two clusters whose union least increases the total within-cluster sum of squares[^ward1963]. The pipeline's notes record that average linkage chained almost every sample into one large cluster, which is why Ward was chosen to get a few balanced groups.

The number of clusters, *k*, was chosen by inspecting summaries for *k* = 2 to 10. These report cluster sizes, the sites in each cluster, and the mean [[term:silhouette width]] computed on [[term:Bray–Curtis dissimilarity]][^braycurtis1957][^rousseeuw1987]. The choice was *k* = 5 for fresh water and *k* = 7 for the marine data, favouring clusters that were balanced and made geographic sense. Clusters with fewer than five samples are not made into slides.

### From cluster to slide

Clustering used every representative MAG, including those later left off the slides. Each slide's profile is then the mean relative-abundance profile of its cluster's samples. In that mean, bins identified as viral (by geNomad) or eukaryotic (by Tiara), and a hand-listed contaminant, are set to zero and the profile is renormalized (Chapter 7). The MAGs are then ranked and the profile is cut to the smallest set accounting for 95% of the abundance, which is renormalized again. That top-95% set is what the player sees, drawn in proportion. A slide therefore shows between 49 and 206 MAGs: fewer where a handful of organisms dominate, more where the community is even.

!!! caveat "Caveat: a slide is a cluster mean, not a sample"
    No real drop of water has exactly the composition of any slide. Each slide averages samples from different sites, depths, dates and sometimes seasons, so it can contain organisms that never co-occurred. The clustering is exploratory: a different *k*, transformation or linkage would draw some boundaries differently, and samples near a boundary could move between slides. The 95% cut hides the rare biosphere, which in any one sample can include hundreds of further genomes. And the abundances are relative. An organism can rise on a slide because others fell, and two slides with the same profile can differ tenfold in cell density. Absolute abundance requires an independent measure of cell counts, such as flow cytometry[^props2017]. Relative data are [[term:compositional data|compositional]], so standard correlation and differential-abundance methods need care[^weiss2017][^lin2020].

!!! caveat "Caveat: read depth is not cell count"
    Converting depth to "percent of cells" assumes one genome copy per cell and equal DNA extraction and sequencing efficiency across organisms. Neither holds exactly. Fast-growing cells carry multiple replicating chromosomes, some cyanobacteria are polyploid, Gram-positive and filamentous organisms may lyse less readily, and filtration retains large and particle-attached cells differently from free-living ones. Treat "% of cells" on a microbe's card as a ranking within a slide, not a census.

## The five freshwater slides

| Slide | Samples | MAGs shown | Most abundant MAG (% of slide) | Largest phyla (share of slide) |
|---|---|---|---|---|
| Lake Winnipeg | 46 | 91 | *Acidiparvus lacustris* (13.4%) | Pseudomonadota 30%, Bacteroidota 23%, Actinomycetota 22%, Acidobacteriota 13% |
| Manitoba Lakes | 41 | 120 | *Fontibacterium* (27.3%) | Pseudomonadota 41%, Actinomycetota 30%, Bacteroidota 11%, Planctomycetota 9% |
| Winnipeg Rivers | 25 | 136 | *Planktothrix agardhii* (6.5%) | Pseudomonadota 23%, Bacteroidota 22%, Actinomycetota 19%, Planctomycetota 11% |
| Prairie Bloom Lakes | 16 | 76 | "OLB9" (Saprospiraceae, 12.3%) | Bacteroidota 54%, Pseudomonadota 13%, Cyanobacteriota 9%, Bacillota 8% |
| Churchill, Hudson Bay | 9 | 49 | *Fontibacterium* (30.2%) | Pseudomonadota 56%, Bacteroidota 26%, Actinomycetota 9%, Planctomycetota 4% |

Of the 335 freshwater MAGs on slides, 245 appear on only one slide and only seven appear on all five. Among those seven are the freshwater SAR11 genome [[mag:dastool-maxbin_001]] and a *Polynucleobacter* genome, [[mag:dastool-metabat_5988|Polynucleobacter MAG]]. The *Polynucleobacter* is the third most abundant MAG on each of the Lake Winnipeg, Manitoba Lakes and Winnipeg Rivers slides.

### [[slide:group-a]]

Lake Winnipeg is among the world's largest freshwater lakes, and one of the most rapidly [[term:eutrophication|eutrophied]]. Phosphorus loading from an agricultural catchment, amplified by increased spring flooding in the Red River basin, drove a shift from the 1990s onwards to recurrent, extensive summer blooms of nitrogen-fixing cyanobacteria[^schindler2012]. Surveys of the 2013 bloom season found blooms dominated by *Aphanizomenon* and *Dolichospermum*. Microcystins were the most abundant cyanotoxin, highest in the north basin, and at 12 of 18 fall sites the microcystin-synthesis gene *mcyA* came from a mix of *Planktothrix* and *Microcystis*[^mckindles2019].

The Lake Winnipeg slide (46 samples from open-lake stations at the surface and at depth, from beaches, and from a few northern lakes) shows a different face of the lake. Its most abundant genome is [[mag:dastool-semibin_040]], *Acidiparvus lacustris* (Holophagaceae, Acidobacteriota), at 13.4%. Close behind are [[mag:dastool-maxbin_001]] at 12.7%, the *Polynucleobacter* MAG at 6.3%, and the acI actinobacterium *Nanopelagicus*, a member of the genome-streamlined, ubiquitous freshwater Nanopelagicales[^neuenschwander2018]. These are the [[term:oligotroph|oligotrophic]], free-living background bacterioplankton of large lakes. No cyanobacterium of any kind is among the slide's top-95% genomes, and no *Aphanizomenon* or *Dolichospermum* MAG appears on any slide.

!!! caveat "Caveat: missing bloom-formers are absence of evidence"
    The absence of *Aphanizomenon* and *Dolichospermum* from the slides does not mean they were absent from the lake. Possible reasons include sampling dates outside the bloom peak, filtration and extraction biases against large filaments and colonies, the difficulty of assembling and binning genomes from co-occurring close relatives, and the 95% abundance cut. Each of these is a hypothesis, not a finding. The bloom genomes that were recovered appear on other slides (below).

Lake Winnipeg's cyanobacteria also produce non-protein amino acids such as BMAA and its isomers, at concentrations that varied with basin depth and nitrogen content in 2016[^bishop2018]. Chapter 10 discusses toxins and public health.

### [[slide:group-b]]

Forty-one samples from lakes across the province, from Ebb and Flow Lake to Split Lake and Assean Lake, form the most "typical" lake slide. [[mag:dastool-maxbin_001]] alone accounts for 27.3% of the profile, and the top five MAGs for 55.5%. Like marine SAR11, the freshwater LD12 clade has a small, streamlined genome. This MAG is 0.93 Mb at 87% completeness and 29% GC. The first LD12 isolate confirmed this streamlining and an oligotrophic lifestyle[^henson2018]. Single-cell genomes show that LD12 populations within a lake are less genetically differentiated than co-occurring acI populations[^garcia2018]. This slide also carries several bloom-associated and buoyant organisms at lower abundance, such as the gas-vesicle-bearing planctomycete [[mag:dastool-lorbin_072]] (1.8%) and the nitrogen-fixing filamentous cyanobacterium [[mag:dastool-comebin_2991]].

### [[slide:group-c]]

Twenty-five samples from the Red and Assiniboine rivers, The Forks and Fort Whyte form the most even slide. Its most abundant MAG is only 6.5% of the profile, the top five only 20.7%, and 136 MAGs make up the top 95%, spread over 13 phyla. Rivers mix inputs from soils, wetlands, wastewater and upstream lakes, so high evenness is expected. The most abundant genome, [[mag:dastool-vamb_534]], is *Planktothrix agardhii*, a filamentous cyanobacterium of shallow, nutrient-rich waters. Its genome carries gas vesicle genes, complete photosystems and an annotated microcystin synthetase, along with antiSMASH clusters most similar to known anabaenopeptin (100% similarity), microviridin, cyanopeptolin and aeruginoside pathways. Microcystin biosynthesis genes in *Planktothrix* have been characterized in detail[^christiansen2003]. A genome can show only the capacity for toxin synthesis, not whether toxin was being made.

### [[slide:group-d]]

Sixteen samples, most from lakes with cyanobacterial blooms, give the most distinctive freshwater slide. It shares few MAGs with the others (only 9 with Lake Winnipeg; Jaccard index 0.06). Bacteroidota make up 54% of the profile. The most abundant MAG is [[mag:dastool-metabat_6681]], a 99.8%-complete Saprospiraceae genome of the code-named genus OLB9, at 12.3%. Next come *Exiguobacterium* and *Cloacibacterium*, followed by heterotrophs typical of bloom decay. The bloom-former itself appears as [[mag:dastool-lorbin_032|a Microcystis MAG]] at 3.5% (sixth). Its genome carries gas vesicle genes and an antiSMASH cluster with 76% similarity to the microcystin-LR pathway, consistent with the classic *mcy* gene cluster of *Microcystis*[^tillett2000]. Here 49% of the slide's abundance is in MAGs carrying a light-driven rhodopsin pump, the highest share among the freshwater slides. That fits the abundance of Bacteroidota, many of which carry proteorhodopsin (Chapter 4).

### [[slide:group-e]]

Nine samples from the Churchill Marine Observatory in December 2024 were sequenced with the freshwater set. In the freshwater co-assembly they cluster as their own slide. Strikingly, the freshwater SAR11 *Fontibacterium* is the most abundant genome here too, at 30.2%, alongside marine taxa such as *Pelagibacter* (marine SAR11) and *Polaribacter*. A plausible interpretation is that the coastal water at Churchill in early winter carries a strong freshwater signal from river discharge. Under-ice studies of a subarctic river plume entering Hudson Bay found cosmopolitan freshwater genera persisting through winter[^blais2024], and Hudson Bay's microbial food webs differ sharply between ice-covered and open-water conditions[^jacquemot2022]. There is a second, methodological, possibility. Because these samples were assembled with freshwater data, marine organisms present only here may have been too rare to assemble, while freshwater genomes were readily available to recruit reads. Both explanations may contribute; the slide alone cannot separate them.

## The seven marine slides

| Slide | Samples | MAGs shown | Most abundant MAG (% of slide) | Largest phyla (share of slide) |
|---|---|---|---|---|
| Sea-Ice Tanks, Churchill | 48 | 153 | Flavobacteriaceae "MAG-120531" (11.6%) | Pseudomonadota 63%, Bacteroidota 33% |
| Oil Spill Tanks, Churchill | 46 | 200 | *Sulfurimonas* (9.1%) | Pseudomonadota 72%, Bacteroidota 12%, Campylobacterota 9% |
| Hudson Bay Coast | 41 | 206 | *Pseudoalteromonas arctica* (13.9%) | Pseudomonadota 77%, Bacteroidota 16% |
| Arctic Sea Ice | 36 | 98 | *Aquiluna* (30.6%) | Actinomycetota 38%, Pseudomonadota 33%, Bacteroidota 29% |
| Arctic Green Layer | 23 | 137 | *Polaribacter* (9.0%) | Bacteroidota 56%, Pseudomonadota 36% |
| Deep Arctic Ocean | 21 | 107 | *Polaribacter* (13.6%) | Pseudomonadota 39%, Bacteroidota 34%, Thermoplasmatota 6% |
| Oil Spill Tanks 2025, Churchill | 19 | 102 | *Sulfurimonas* (39.3%) | Campylobacterota 40%, Pseudomonadota 33%, Bacteroidota 19% |

### The Churchill sea-ice tanks: clean, oiled and again in 2025 ([[slide:sea-a]], [[slide:sea-b]], [[slide:sea-g]])

The outdoor tanks at the Churchill Marine Observatory let researchers grow sea ice on natural seawater and release small, controlled amounts of oil beneath it. The clustering separated the mostly clean (control) tanks of winter 2024 (Sea-Ice Tanks, 48 samples) from the oiled tanks (Oil Spill Tanks, 46 samples). The 2025 experiment, with oiled and clean tanks, formed its own cluster (19 samples). The clean-tank slide is dominated by cold-adapted heterotrophs typical of polar seawater and ice: an uncultured Flavobacteriaceae genus, *Sulfitobacter* ([[mag:sea-binette_250]], 11.1%), *Yoonia* and *Cognaticolwellia*. Sea ice is not a sterile matrix. Bacterial and archaeal communities persist inside winter ice and its brine channels[^collins2010].

The oiled-tank slide looks different. The top genome is [[mag:sea-binette_202]], a *Sulfurimonas* (Campylobacterota) whose genome encodes a reverse TCA cycle for CO₂ fixation (complete by KEGG-Decoder, two-thirds complete as a KEGG module), sulfide-oxidation genes, a Ni/Fe hydrogenase and a high-affinity *cbb3* oxidase: a [[term:chemolithoautotroph]] of low-oxygen, sulfide-bearing conditions. It accounts for 9.1% of the 2024 oiled-tank slide and 39.3% of the 2025 tank slide, the most extreme dominance on any marine slide. Sixth on the oiled slide is [[mag:sea-magscot_041]], a 99.8%-complete *Cycloclasticus*. This genus was described as an aromatic-hydrocarbon degrader from marine sediments[^dyksterhouse1995], and its genome here carries a complete benzene-to-catechol module and a ring-hydroxylating dioxygenase. After the Deepwater Horizon spill, the deep oil plume was rapidly enriched in indigenous cold-adapted hydrocarbon degraders[^hazen2010]. Natural gas and temperature then structured a succession in which *Colwellia* and *Cycloclasticus* rose after the initial Oceanospirillales bloom[^redmond2012]. Chemical dispersants changed which degraders grew and could suppress some of them[^kleindienst2015]. A *Colwellia* ([[mag:sea-binette_849]]) is also among the top five on the oiled-tank slide.

These comparisons are between composition-based clusters, not paired before-and-after series. The Sea-Ice Tanks slide is mostly control tanks, the 2024 Oil Spill Tanks slide comes from the oil experiment, and the 2025 slide pools oiled and clean tanks. *Sulfurimonas* shares of 0.16%, 9.1% and 39.3% are shares of each cut profile; a share can rise while the organism's absolute abundance falls, and a microbe missing from a slide's bars has only fallen outside the displayed 95%. Testing an oil effect needs treatment, tank identity, sampling time, biological replicates and an independent measure of absolute abundance.

!!! think "Think about it"
    *Sulfurimonas* is not a hydrocarbon degrader. Why might a sulfide- and hydrogen-oxidizing autotroph become the most abundant organism in oiled, ice-covered tanks? Consider what oil degradation does to oxygen, and what anaerobic processes might then produce. What measurements would test your hypothesis, and why can a relative-abundance slide not test it alone?

### [[slide:sea-c]]

Forty-one samples from the coast near Churchill and Chesterfield Inlet, plus bottle incubations of seawater given a little oil, form the slide with the most MAGs (206). Its top two genomes are fast-growing gammaproteobacteria: [[mag:sea-binette_514]] (*Pseudoalteromonas arctica*, 13.9%) and [[mag:sea-binette_361]] (*Halopseudomonas*, 12.5%), the latter a single-contig, 100%-complete MAG. [[term:copiotroph|Copiotrophs]] like these bloom when organic substrate is added, which fits the inclusion of bottle incubations. Only 9% of this slide's abundance is in rhodopsin-carrying MAGs, the lowest of any slide.

### The High Arctic cruise ([[slide:sea-d]], [[slide:sea-e]], [[slide:sea-f]])

Samples from a 2025 research cruise among the Queen Elizabeth Islands of Nunavut's High Arctic, west and southwest of Ellesmere Island around Eureka and Nansen sounds, separated cleanly by habitat and depth. The three slides share relatively few MAGs (Jaccard 0.28 between ice and the green layer, 0.10 between ice and deep water).

**Arctic Sea Ice** (36 samples of ice and surface water) is the most dominated marine slide after the 2025 tanks. [[mag:sea-binette_209]], an *Aquiluna* (Microbacteriaceae, Actinomycetota), makes up 30.6% of the profile. Its 1.43 Mb genome carries four rhodopsin genes, including an actinorhodopsin and a heliorhodopsin, and no motility genes. Overall, 65% of this slide's abundance is in MAGs with a light-driven pump, the highest share in the game. That is consistent with a sunlit surface habitat where light-harvesting heterotrophy pays. Ice algae fuel much of this system, and when the ice melts their biomass can sink rapidly to the sea floor[^boetius2013].

**Arctic Green Layer** (23 samples from about 10–40 m, the [[term:subsurface chlorophyll maximum]]) is dominated by Bacteroidota (56%). The top genome is [[mag:sea-binette_384]], a *Polaribacter* whose genome encodes alginate lyases, laminarinases and other enzymes for algal polysaccharides, plus a proteorhodopsin. Bloom-associated Flavobacteriia such as *Polaribacter* succeed one another as algal polysaccharides become available[^teeling2012].

**Deep Arctic Ocean** (21 samples from 80–200 m and near the sea floor) has the same *Polaribacter* MAG on top (13.6%), probably sinking with algal material from above. Below it are sulfur-oxidizing *Pseudothioglobus*, and most of the game's marine archaea: Marine Group II Thermoplasmatota (6% of the slide) and Nitrosopumilaceae such as [[mag:sea-binette_518|a *Nitrosopumilus* MAG]] (0.95%), which carries ammonia monooxygenase genes. Ammonia-oxidizing archaea were first isolated from marine water[^konneke2005]. They become prominent below the sunlit layer, where ammonia oxidation is a major source of energy for carbon fixation.

![Twelve slides, two co-assemblies: how samples become slides](figures/professional-09-slides.svg)

## What the slides can be used for

The slides are a teaching abstraction, but they rest on data good enough to support real questions at the level of "which kinds of organism characterize which waters". Gradients show up clearly: freshwater slides dominated by streamlined oligotrophs (LD12, acI, *Polynucleobacter*); bloom lakes and rivers rich in Bacteroidota and cyanobacteria; marine tanks shifting to sulfur- and hydrocarbon-associated taxa under oil; and Arctic slides structured by light and depth. The slides are not suitable for estimating absolute abundance, for detecting rare taxa, for tracking change at one site over time, or for testing a treatment effect. The oil-tank slides, for instance, are clusters, not experimental contrasts. Those questions need the per-sample data, with appropriate compositional statistics, and the reuse notes in Chapter 12.

!!! try "Try it in the game"
    Visit [[slide:group-a]], [[slide:group-d]] and [[slide:sea-d]] in turn, and open the 🗺️ map on each to see where the water came from. On each slide, estimate by eye what fraction of the microbes look identical (the dominant MAG). Check your estimate against the tables in this chapter. Then press 🧩 on each slide and compare how many phyla you see. Which slide is most even, and which is most dominated? Explain the difference using the habitat.

!!! curriculum "Manitoba curriculum"
    **Grade 2 (SCI.2.E.4; legacy 2-4-06, 2-4-11):** the important role water plays in Earth's environment, fresh water and oceans, and "importance of clean air and water". The slides span lake, river, sea and ice. **Grade 4 (SCI.4.E.13; legacy 4-1-07, 4-1-14):** "every living organism has adapted to survive in a specific habitat", local and regional habitats, and human-caused changes such as oil and nutrients. **Grade 8 (SCI.8.E.6; legacy 8-4-07, 8-4-17):** water's properties (ice floats, so lakes freeze from the top and microbes survive under ice), watersheds draining to Lake Winnipeg, and substances that pollute water. **Grade 10 (SCI.10.E.20, SCI.10.E.21; legacy S2-1-08):** resilient ecosystems and biogeochemical cycles, human harm including "lake eutrophication", and documenting biodiversity in a local or regional ecosystem. The C.1 example "Analyze local water bodies for signs of eutrophication (nitrates, phosphates, algae)" pairs naturally with the Prairie Bloom Lakes and Lake Winnipeg slides. **Current Topics in the Sciences 30S (GLO D2):** "complex interactions occur within and among these systems at many scales". The slides run from single genomes to whole regions.

## Check your understanding

1. Describe the steps that turn a table of per-sample read depths into the profile shown on a slide, including every point at which bins or samples are removed.
2. Why might Ward linkage on Hellinger-transformed abundances give more useful slides than average linkage, and what is lost by using a cluster mean?
3. The Churchill, Hudson Bay slide is dominated by a freshwater SAR11 genome. Give one ecological and one methodological explanation, and propose a test that would distinguish them.
4. The 2025 tank slide is 39.3% *Sulfurimonas*. Explain why this does not mean that *Sulfurimonas* cells were more numerous in 2025 than in 2024.
5. *Aphanizomenon* and *Dolichospermum* dominate Lake Winnipeg's summer blooms but are not on any slide. List at least three reasons this could happen without contradicting the bloom surveys.

## References

- Bishop SL, Kerkovius JK, Menard F, et al. (2018). N-β-Methylamino-L-Alanine and its naturally occurring isomers in cyanobacterial blooms in Lake Winnipeg. *Neurotox Res* 33(1):133-142. [doi:10.1007/s12640-017-9820-z](https://doi.org/10.1007/s12640-017-9820-z)
- Blais M-A, Vincent WF, Vigneron A, et al. (2024). Diverse winter communities and biogeochemical cycling potential in the under-ice microbial plankton of a subarctic river-to-sea continuum. *Microbiol Spectr* 12(5):e0416023. [doi:10.1128/spectrum.04160-23](https://doi.org/10.1128/spectrum.04160-23)
- Boetius A, Albrecht S, Bakker K, et al. (2013). Export of algal biomass from the melting Arctic sea ice. *Science* 339(6126):1430-1432. [doi:10.1126/science.1231346](https://doi.org/10.1126/science.1231346)
- Bray JR, Curtis JT (1957). An ordination of the upland forest communities of southern Wisconsin. *Ecol Monogr* 27(4):325-349. [doi:10.2307/1942268](https://doi.org/10.2307/1942268)
- Christiansen G, Fastner J, Erhard M, et al. (2003). Microcystin biosynthesis in Planktothrix: genes, evolution, and manipulation. *J Bacteriol* 185(2):564-572. [doi:10.1128/JB.185.2.564-572.2003](https://doi.org/10.1128/JB.185.2.564-572.2003)
- Collins RE, Rocap G, Deming JW (2010). Persistence of bacterial and archaeal communities in sea ice through an Arctic winter. *Environ Microbiol* 12(7):1828-1841. [doi:10.1111/j.1462-2920.2010.02179.x](https://doi.org/10.1111/j.1462-2920.2010.02179.x)
- Dyksterhouse SE, Gray JP, Herwig RP, et al. (1995). Cycloclasticus pugetii gen. nov., sp. nov., an aromatic hydrocarbon-degrading bacterium from marine sediments. *Int J Syst Bacteriol* 45(1):116-123. [doi:10.1099/00207713-45-1-116](https://doi.org/10.1099/00207713-45-1-116)
- Garcia SL, Stevens SLR, Crary B, et al. (2018). Contrasting patterns of genome-level diversity across distinct co-occurring bacterial populations. *ISME J* 12(3):742-755. [doi:10.1038/s41396-017-0001-0](https://doi.org/10.1038/s41396-017-0001-0)
- Hazen TC, Dubinsky EA, DeSantis TZ, et al. (2010). Deep-sea oil plume enriches indigenous oil-degrading bacteria. *Science* 330(6001):204-208. [doi:10.1126/science.1195979](https://doi.org/10.1126/science.1195979)
- Henson MW, Lanclos VC, Faircloth BC, et al. (2018). Cultivation and genomics of the first freshwater SAR11 (LD12) isolate. *ISME J* 12(7):1846-1860. [doi:10.1038/s41396-018-0092-2](https://doi.org/10.1038/s41396-018-0092-2)
- Jacquemot L, Vigneron A, Tremblay JÉ, et al. (2022). Contrasting sea ice conditions shape microbial food webs in Hudson Bay (Canadian Arctic). *ISME Commun* 2(1):104. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
- Kleindienst S, Seidel M, Ziervogel K, et al. (2015). Chemical dispersants can suppress the activity of natural oil-degrading microorganisms. *Proc Natl Acad Sci U S A* 112(48):14900-14905. [doi:10.1073/pnas.1507380112](https://doi.org/10.1073/pnas.1507380112)
- Könneke M, Bernhard AE, de la Torre JR, et al. (2005). Isolation of an autotrophic ammonia-oxidizing marine archaeon. *Nature* 437(7058):543-546. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
- Legendre P, Gallagher ED (2001). Ecologically meaningful transformations for ordination of species data. *Oecologia* 129(2):271-280. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
- Lin H, Peddada SD (2020). Analysis of compositions of microbiomes with bias correction. *Nat Commun* 11(1):3514. [doi:10.1038/s41467-020-17041-7](https://doi.org/10.1038/s41467-020-17041-7)
- McKindles KM, Zimba PV, Chiu AS, et al. (2019). A multiplex analysis of potentially toxic cyanobacteria in Lake Winnipeg during the 2013 bloom season. *Toxins (Basel)* 11(10):587. [doi:10.3390/toxins11100587](https://doi.org/10.3390/toxins11100587)
- Neuenschwander SM, Ghai R, Pernthaler J, et al. (2018). Microdiversification in genome-streamlined ubiquitous freshwater Actinobacteria. *ISME J* 12(1):185-198. [doi:10.1038/ismej.2017.156](https://doi.org/10.1038/ismej.2017.156)
- Props R, Kerckhof FM, Rubbens P, et al. (2017). Absolute quantification of microbial taxon abundances. *ISME J* 11(2):584-587. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
- Redmond MC, Valentine DL (2012). Natural gas and temperature structured a microbial community response to the Deepwater Horizon oil spill. *Proc Natl Acad Sci U S A* 109(50):20292-20297. [doi:10.1073/pnas.1108756108](https://doi.org/10.1073/pnas.1108756108)
- Rousseeuw PJ (1987). Silhouettes: a graphical aid to the interpretation and validation of cluster analysis. *J Comput Appl Math* 20:53-65. [doi:10.1016/0377-0427(87)90125-7](https://doi.org/10.1016/0377-0427%2887%2990125-7)
- Schindler DW, Hecky RE, McCullough GK (2012). The rapid eutrophication of Lake Winnipeg: greening under global change. *J Great Lakes Res* 38(S3):6-13. [doi:10.1016/j.jglr.2012.04.003](https://doi.org/10.1016/j.jglr.2012.04.003)
- Teeling H, Fuchs BM, Becher D, et al. (2012). Substrate-controlled succession of marine bacterioplankton populations induced by a phytoplankton bloom. *Science* 336(6081):608-611. [doi:10.1126/science.1218344](https://doi.org/10.1126/science.1218344)
- Tillett D, Dittmann E, Erhard M, et al. (2000). Structural organization of microcystin biosynthesis in Microcystis aeruginosa PCC7806: an integrated peptide-polyketide synthetase system. *Chem Biol* 7(10):753-764. [doi:10.1016/s1074-5521(00)00021-1](https://doi.org/10.1016/s1074-5521%2800%2900021-1)
- Ward JH (1963). Hierarchical grouping to optimize an objective function. *J Am Stat Assoc* 58(301):236-244. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
- Weiss S, Xu ZZ, Peddada S, et al. (2017). Normalization and microbial differential abundance strategies depend upon data characteristics. *Microbiome* 5(1):27. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)

[^legendre2001]: Legendre and Gallagher (2001). *Oecologia*. [doi:10.1007/s004420100716](https://doi.org/10.1007/s004420100716)
[^ward1963]: Ward (1963). *J Am Stat Assoc*. [doi:10.1080/01621459.1963.10500845](https://doi.org/10.1080/01621459.1963.10500845)
[^braycurtis1957]: Bray and Curtis (1957). *Ecol Monogr*. [doi:10.2307/1942268](https://doi.org/10.2307/1942268)
[^rousseeuw1987]: Rousseeuw (1987). *J Comput Appl Math*. [doi:10.1016/0377-0427(87)90125-7](https://doi.org/10.1016/0377-0427%2887%2990125-7)
[^props2017]: Props et al. (2017). *ISME J*. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
[^weiss2017]: Weiss et al. (2017). *Microbiome*. [doi:10.1186/s40168-017-0237-y](https://doi.org/10.1186/s40168-017-0237-y)
[^lin2020]: Lin and Peddada (2020). *Nat Commun*. [doi:10.1038/s41467-020-17041-7](https://doi.org/10.1038/s41467-020-17041-7)
[^schindler2012]: Schindler et al. (2012). *J Great Lakes Res*. [doi:10.1016/j.jglr.2012.04.003](https://doi.org/10.1016/j.jglr.2012.04.003)
[^mckindles2019]: McKindles et al. (2019). *Toxins (Basel)*. [doi:10.3390/toxins11100587](https://doi.org/10.3390/toxins11100587)
[^neuenschwander2018]: Neuenschwander et al. (2018). *ISME J*. [doi:10.1038/ismej.2017.156](https://doi.org/10.1038/ismej.2017.156)
[^bishop2018]: Bishop et al. (2018). *Neurotox Res*. [doi:10.1007/s12640-017-9820-z](https://doi.org/10.1007/s12640-017-9820-z)
[^henson2018]: Henson et al. (2018). *ISME J*. [doi:10.1038/s41396-018-0092-2](https://doi.org/10.1038/s41396-018-0092-2)
[^garcia2018]: Garcia et al. (2018). *ISME J*. [doi:10.1038/s41396-017-0001-0](https://doi.org/10.1038/s41396-017-0001-0)
[^christiansen2003]: Christiansen et al. (2003). *J Bacteriol*. [doi:10.1128/JB.185.2.564-572.2003](https://doi.org/10.1128/JB.185.2.564-572.2003)
[^tillett2000]: Tillett et al. (2000). *Chem Biol*. [doi:10.1016/s1074-5521(00)00021-1](https://doi.org/10.1016/s1074-5521%2800%2900021-1)
[^blais2024]: Blais et al. (2024). *Microbiol Spectr*. [doi:10.1128/spectrum.04160-23](https://doi.org/10.1128/spectrum.04160-23)
[^jacquemot2022]: Jacquemot et al. (2022). *ISME Commun*. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
[^collins2010]: Collins et al. (2010). *Environ Microbiol*. [doi:10.1111/j.1462-2920.2010.02179.x](https://doi.org/10.1111/j.1462-2920.2010.02179.x)
[^dyksterhouse1995]: Dyksterhouse et al. (1995). *Int J Syst Bacteriol*. [doi:10.1099/00207713-45-1-116](https://doi.org/10.1099/00207713-45-1-116)
[^hazen2010]: Hazen et al. (2010). *Science*. [doi:10.1126/science.1195979](https://doi.org/10.1126/science.1195979)
[^redmond2012]: Redmond and Valentine (2012). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.1108756108](https://doi.org/10.1073/pnas.1108756108)
[^kleindienst2015]: Kleindienst et al. (2015). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.1507380112](https://doi.org/10.1073/pnas.1507380112)
[^boetius2013]: Boetius et al. (2013). *Science*. [doi:10.1126/science.1231346](https://doi.org/10.1126/science.1231346)
[^teeling2012]: Teeling et al. (2012). *Science*. [doi:10.1126/science.1218344](https://doi.org/10.1126/science.1218344)
[^konneke2005]: Könneke et al. (2005). *Nature*. [doi:10.1038/nature03911](https://doi.org/10.1038/nature03911)
