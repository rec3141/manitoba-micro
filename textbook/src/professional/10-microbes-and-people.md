---
title: Microbes and people
chapter: 10
curriculum: [SCI.7.E.23, 7-1-14, 8-4-15, 8-4-17, SCI.9.E.22, SCI.10.E.14, SCI.10.E.21, S2-1-02, C11-4-13, C11-4-19, SCI.10.C.1]
---

# Microbes and people

Every glass of tap water in Winnipeg, every beach advisory on Lake Winnipeg and every plan for an oil spill in Hudson Bay rests on aquatic microbiology. The same microbial communities that run the nutrient cycles of Chapter 5 also make toxins, break down oil, make and eat greenhouse gases and, very rarely, include organisms that make people sick. This chapter looks at those connections. It uses the game's genomes as case studies and keeps a firm line between what a genome *can* do and what a population *is* doing. It ends with the careers that turn this knowledge into practice.

Two cautions apply throughout. First, a [[term:metagenome-assembled genome]] (MAG) records [[term:genetic potential]]: genes present in the DNA, not proteins made or chemistry carried out. Second, the game's abundances are relative. A microbe that makes up 6% of the cells on a slide may be dense in a turbid river or sparse in a clear lake, and nothing in the slide alone tells you which (Chapter 12).

## Drinking water: removing microbes, and what they leave behind

Manitoba draws drinking water from rivers, lakes and groundwater. The Grade 8 legacy outcome 8-4-15 lists the classic treatment steps: filtration, settling, chlorination and fluoridation. Each step has a microbial purpose. Coagulation and settling remove particles, and most bacteria in a lake are attached to particles or are themselves particle-sized (0.2–2 µm). Filtration through sand or membranes removes much of what is left. Disinfection with chlorine, chloramine, ozone or ultraviolet light inactivates the remainder, and a chlorine residual left in the pipes guards against regrowth on the way to the tap.

Microbes affect water treatment in three ways besides being removed:

1. **Dissolved organic matter.** Bacteria and algae release dissolved organic carbon, and chlorine reacts with it to form disinfection by-products. Water rich in algae is harder and costlier to treat.
2. **Taste and odour.** Some cyanobacteria and actinobacteria make terpenoid odour compounds such as geosmin, which people can smell at very low concentrations. These compounds are a nuisance, not a hazard. antiSMASH finds terpene clusters in nearly every MAG in the game (327 of the 335 freshwater MAGs carry at least one biosynthetic cluster, and terpene and terpene-precursor clusters are the most common kinds), but a terpene cluster is a broad family. None of the clusters in the game's dossiers is annotated as similar to a known geosmin cluster, so the genomes neither confirm nor exclude odour producers.
3. **Cyanotoxins.** These are the main microbial reason Manitoba's water utilities watch Lake Winnipeg and prairie reservoirs every summer.

Senior chemistry links here. C11-4-13 asks students to work with concentrations in parts per million and parts per billion, and C11-4-19 asks them to "describe the process of treating a water supply, identifying the allowable concentrations of metallic and organic species in water suitable for consumption." Cyanotoxins are regulated at the low-microgram-per-litre scale (parts per billion), so they are a good worked example of why those units matter.

## Cyanobacterial blooms and toxins in Manitoba

Lake Winnipeg has become one of the most eutrophic large lakes in the world. Its phosphorus load rose steeply in the late twentieth century, and blooms of nitrogen-fixing cyanobacteria now cover much of the north basin in summer.[^schindler2012] Whole-lake experiments at the nearby Experimental Lakes Area in northwestern Ontario showed decades earlier that phosphorus, not nitrogen or carbon, controls bloom size in such lakes,[^schindler1974] and that cutting nitrogen inputs alone only favours nitrogen-fixing cyanobacteria.[^schindler2008] Sediment records from lakes along a human-impact gradient suggest that land-use change brought cyanobacteria forward in time, and that climate warming has since raised the potential for microcystin production, in high- and low-impact lakes alike.[^erratt2023]

### Microcystins

Microcystins are cyclic heptapeptides that inhibit protein phosphatases in liver cells. They are made by a large hybrid nonribosomal peptide synthetase and polyketide synthase pathway encoded by the *mcy* gene cluster, first described in full in *Microcystis aeruginosa*.[^tillett2000] A related *mcy* cluster was later characterized in *Planktothrix*, where the genes also vary between toxic and non-toxic strains.[^christiansen2003] In Lake Winnipeg a multi-site survey of the 2013 bloom season found microcystins to be the most abundant cyanotoxin at all stations, highest in the north basin. Sequencing of *mcyA* genes in fall samples showed that 12 of 18 sites held a mix of *Planktothrix* and *Microcystis* with the capacity to make microcystin, even though concentrations at the time were low.[^mckindles2019]

The game's genomes match that survey well:

- [[mag:dastool-lorbin_032|The game's *Microcystis* MAG]] (93.9% complete, 7.45% contamination) is the sixth most abundant microbe on [[slide:group-d]] at about 3.5% of cells, and also occurs on [[slide:group-c]]. antiSMASH finds 18 biosynthetic regions in it. One is a hybrid NRPS/T1PKS region annotated as 76% similar to the microcystin-LR reference cluster, and Bakta names microcystin synthetases D, I and J. It also carries clusters similar to microviridin B (100%), micropeptin K139 (87%), aeruginosin and three cyanobactin regions (two piricyclamide-like, one microcyclamide-like). This is as strong a genomic case for a potential microcystin producer as a MAG can make.
- [[mag:dastool-vamb_534]] (*Planktothrix agardhii*, 93.6% complete, 0.94% contamination) is the most abundant microbe on the Winnipeg Rivers slide, at about 6.5% of cells. It carries clusters similar to anabaenopeptin (100%), microviridin K (87%), cyanopeptolin and aeruginoside, and Bakta annotates one gene as a "microcystin synthetase". antiSMASH, however, does not report a microcystin-like cluster.

!!! caveat "Caveat: a toxin gene is not a toxin measurement"
    For Plani, one annotated synthetase without a recognized *mcy* cluster could mean several things. The strain may lack *mcy*, as many *Planktothrix* strains do;[^christiansen2003] the cluster may sit in the roughly 6% of the genome that the MAG is missing; or a gene for a related peptide may be mislabelled. For Microcystis, a complete-looking cluster shows the potential to make toxin. It does not show that toxin was made, how much, or when, because toxin quotas vary with strain, light, nitrogen and growth phase. The MAG also blends closely related strains that share a lake: the 7.45% contamination could come from a second *Microcystis* genotype. Only chemical measurement (LC-MS/MS or ELISA) of water samples answers "is the water toxic?". Genomics answers "who could make it?", which is useful for deciding what to monitor.

### Other bloom metabolites

Cyanobacteria make many other peptides: anabaenopeptins, cyanopeptolins, microviridins and aeruginosins. These are protease inhibitors with real bioactivity, but they are not regulated toxins in drinking water. A second, contested class is the non-protein amino acids. N-β-methylamino-L-alanine (BMAA) and its isomers were detected in Lake Winnipeg bloom material, with BMAA highest in the deep, low-nitrogen centre of the north basin.[^bishop2018] The authors stress that they did not measure food or water and that exposure risk is unknown. No gene cluster for BMAA synthesis is known, so MAGs cannot address it at present.

!!! think "Think about it"
    Microcystis is about 3.5% of cells on the Prairie Bloom Lakes slide, but the slide pools 16 samples. If one sample were a dense surface scum and the rest were open water, how would the cluster mean hide or exaggerate risk at a single beach? What extra measurement would you want before posting an advisory?

## Pathogens: putting risk in proportion

People often ask whether the game's microbes are "germs". Almost none are. Of the 939 MAGs on the slides, the large majority belong to free-living aquatic lineages: Pelagibacteraceae, Nanopelagicaceae, Flavobacteriaceae, Rhodobacteraceae, Burkholderiaceae and many groups with only code names (Chapter 8). Human pathogens usually make up a tiny share of open-water communities. When they occur they are usually tied to sewage, animal faeces or stormwater, and they are typically far below the [[term:detection limit]] of shotgun metagenomics at the sequencing depths used here.

Two features of the data deserve explanation, because both are easy to misread.

**Contaminants removed by hand.** `tools/exclude_mags.json` lists MAGs that were left off every slide as obvious contaminants from handling or laboratory kits. At present it lists one: a *Cutibacterium acnes* genome, a human skin bacterium, at 0.3% of the Deep Arctic Ocean slide. Its presence says something about how samples are handled, not about the Arctic Ocean. Every metagenomic study carries such signals, and kit and handling controls (blank extractions) are how they are recognized.

**Antibiotic-resistance annotations are everywhere.** Bakta annotates a gene product containing "lactamase" in 587 of the 939 on-slide MAGs, and efflux or multidrug transporter genes in 857. These are not signs of clinical resistance. Beta-lactamase and metallo-beta-lactamase superfamilies are ancient and widespread enzyme families that do many jobs in environmental bacteria. Efflux pumps export many compounds, from metals to the bacterium's own metabolites. Whether a gene confers resistance to a clinically relevant antibiotic depends on the exact variant, its expression and whether it sits on a mobile element that can move into a pathogen. A careful resistance survey would use curated resistance databases with strict identity thresholds, and would note which genes sit on plasmids or other mobile elements. Of the renewed outcomes, SCI.9.E.22 ("antibiotics, vaccines, antibiotic resistance") and SCI.10.E.25 (humans influence evolution, e.g. antibiotic resistance) are the natural classroom homes for this nuance.

!!! caveat "Caveat: absence of evidence"
    No pathogen MAG on a slide does not mean no pathogens in the water. A genome is only assembled if it is abundant enough to give enough coverage, and the slides keep only the MAGs that together make up 95% of the cluster-mean abundance. A pathogen at one cell in ten thousand would be invisible. Beach and drinking-water safety rests on targeted culture or qPCR tests for faecal indicator bacteria such as *E. coli*, not on metagenomes.

## Oil in cold water

As sea ice retreats and shipping through Hudson Bay and the Arctic grows, the question of how oil behaves in ice-covered seas matters more each year. The outdoor sea-ice tanks at the Churchill Marine Observatory let scientists run small, controlled spills under real ice, next to clean control tanks. Those experiments give the game three slides: [[slide:sea-a]] (mostly clean tanks), [[slide:sea-b]] (oiled tanks, 2024) and [[slide:sea-g]] (the 2025 experiment, with oiled and clean tanks).

### What the literature says

The best-studied natural experiment is the 2010 *Deepwater Horizon* blowout in the Gulf of Mexico. In the deep hydrocarbon plume (about 5 °C), Oceanospirillales bacteria bloomed quickly and degradation went faster than expected.[^hazen2010] Metagenomes, metatranscriptomes and single-cell genomes showed that the dominant plume organisms expressed genes for alkane degradation, and that genes for degrading aromatic compounds were also present.[^mason2012] Communities changed as the plume aged: *Colwellia* rose as natural gases (ethane, propane) and cold favoured it, and incubations showed that temperature shaped which taxa responded.[^redmond2012] Experiments with the dispersant Corexit found it could suppress natural oil degraders such as *Marinobacter* and favour other taxa, including *Colwellia*, without speeding up hydrocarbon oxidation.[^kleindienst2015] The general lessons are that oil degraders are native members of marine communities, that they respond within days to weeks, and that different oil fractions (alkanes, aromatics, gases) favour different specialists.

### What the Churchill genomes show

Three marine MAGs fit those lessons.

- **[[mag:sea-magscot_041]]** is a near-complete *Cycloclasticus* genome (99.8% complete, 0.38% contamination, 15 contigs). It is the sixth most abundant microbe on the 2024 oil tanks slide, at about 2.9% of cells, and is not among the drawn microbes on any other slide. *Cycloclasticus* ("ring breaker") was described as a marine specialist in degrading aromatic hydrocarbons such as naphthalene and phenanthrene.[^dyksterhouse1995] The genome agrees: KEGG-Decoder scores benzene-to-catechol degradation as complete and naphthalene-to-salicylate at 0.75, and Bakta finds a ring-hydroxylating dioxygenase ferredoxin. It also encodes a complete Sox system for thiosulfate oxidation, and an ectoine cluster (100% similar to the reference) for coping with salt.
- **[[mag:sea-binette_849]]** (*Colwellia*, 99.96% complete) is the fifth most abundant microbe on the 2024 oil tanks slide (3.6% of cells), against 1.9% in the mostly clean tank series. Its genome has a complete benzene-to-catechol module and a full set of denitrification steps, from nitrate reduction to nitrous-oxide reduction. That is a plausible kit for a cold-adapted oil degrader that can switch to nitrate when oxygen runs low.
- **[[mag:sea-binette_202]]** (*Sulfurimonas*, 99.9% complete, 5.7% contamination) is the most striking. It is the number one microbe on both oil-tank slides: about 9.1% of cells in 2024 and 39.3% in 2025. Yet it is only 0.16% of cells in the mostly clean tanks and on the Hudson Bay coast. It is not a hydrocarbon degrader. Its genome describes a [[term:chemolithoautotroph]]: a reverse TCA cycle for fixing CO₂ (complete by KEGG-Decoder, two-thirds complete as a KEGG module), sulfide oxidation genes, a quinone-reactive Ni/Fe hydrogenase and a high-affinity *cbb₃* oxidase for low oxygen. Its nitrate reductase belongs to an assimilatory pathway (nitrate to ammonium for growth); unlike the rarer *Sulfurimonas* [[mag:sea-binette_143]], it has no respiratory nitrate reductase or denitrification genes.

Sully's bloom is a hypothesis generator. Oil degradation uses up oxygen, and under ice, where gas exchange is blocked, the water near oiled zones may become suboxic. Sulfate reducers in anoxic microsites could then make sulfide, and sulfide plus a little oxygen is exactly the niche that *Sulfurimonas* exploits. A [[term:secondary responder]] like this, which feeds on the by-products of oil degradation rather than on oil, would be an indirect but sensitive sign of a spill. None of this has been measured in the tanks from these data: the slides cannot tell oxygen, sulfide or hydrocarbon concentrations apart, and Sully's own chat file rightly lists "why I bloomed" as unknown.

!!! caveat "Caveat: a genome label is a rule, not a measurement"
    The game shows Cyccy with the trait "eats methane". The trait comes from a rule in `build_slides.py`: genes for the copper membrane monooxygenase family (*amo*/*pmo* share KEGG orthologues) plus an order on a methanotroph list (Methylococcales) are read as methane oxidation. *Cycloclasticus* sits in Methylococcales, but in this genus these monooxygenases are thought to oxidize short alkanes such as ethane and propane rather than methane. The dossier's chat text says so. Rules that turn genes into traits are useful at the scale of a thousand genomes, but each call is a hypothesis, and lineage-specific knowledge can overturn it.

![Share of each Churchill tank slide's displayed profile held by three MAGs. The slides are composition-based clusters (mostly control tanks; the 2024 oil experiment; oiled and clean tanks from 2025), not paired treatments; a dash marks a MAG outside the displayed profile](figures/professional-10-oil-responders.svg)

## Greenhouse gases: methane and the lake carbon budget

Inland waters punch above their area in the carbon cycle. A global synthesis estimated that methane emissions from lakes, reservoirs and rivers, expressed as CO₂ equivalents, offset a quarter or more of the continental land carbon sink.[^bastviken2011] Most of that methane is made by methanogenic archaea in anoxic sediments. Much of it is then eaten before it reaches the air, by aerobic methanotrophs at the oxic–anoxic boundary and, in some systems, by anaerobic methane oxidizers such as *Methylomirabilis*, which couples methane oxidation to nitrite reduction and makes its own oxygen inside the cell.[^ettwig2010]

The game holds two freshwater [[term:methanotroph]] genomes with the particulate methane monooxygenase (*pmoCAB*) that starts methane oxidation:

- [[mag:dastool-vamb_617]] (*Methylobacter*, 96.6% complete, 0.64% contamination), at about 0.6% of cells on [[slide:group-a]]. Bakta annotates the alpha and beta subunits of particulate methane monooxygenase and the C subunit family. KEGG-Decoder scores the serine pathway for formaldehyde assimilation at 0.8.
- [[mag:dastool-lorbin_123]] (*Methylocystis*, 83.2% complete, 6.65% contamination), at about 1.6% of cells on the Winnipeg Rivers slide, with particulate methane monooxygenase genes and a partial serine pathway (0.5).

The game's genomes also mark what is missing. No methanogen genome made it onto a slide. The rule for methanogenesis in `genotype()` (methyl-coenzyme M reductase module M00567 at least 0.66 complete) fires for no on-slide MAG. That is unsurprising: methanogens live in sediments and anoxic bottom water, while nearly all the game's samples are open water and ice. It is a reminder that a sampling design determines which processes can be seen at all.

!!! fact "Did you know?"
    The same copper monooxygenase enzyme family oxidizes ammonia in nitrifiers (*amo*) and methane in methanotrophs (*pmo*), and the KEGG orthologues used for annotation cannot tell them apart. The game decides by lineage and by Bakta product names. That is how Mipa becomes a methane eater and [[mag:dastool-vamb_595]] (a Nitrosomonadaceae genome) becomes an ammonia oxidizer.

Nitrous oxide (N₂O), a greenhouse gas whose 100-year warming potential is roughly 270 to 300 times that of CO₂ per unit mass, is the other microbial climate link. It is made during nitrification and as an intermediate of denitrification, and it is consumed by nitrous-oxide reductase (*nosZ*). In the marine dossiers, 28 MAGs carry the game's "breathes nitrate" trait (denitrification module M00529 at least 0.75 complete). Colly is one, with all four steps scored as complete. Organisms with *nosZ* are a potential N₂O sink. Whether a community is a net source or sink depends on oxygen, nitrate and carbon supply, and the genomes cannot settle that.

Climate change feeds back on these microbes. Warmer water lengthens bloom seasons and strengthens stratification. Longer ice-free seasons change light, mixing and the timing of the spring bloom, and in Hudson Bay they change the structure of the microbial food web.[^jacquemot2022] SCI.10.E.14 ("human-induced climate change. Include: greenhouse gas emissions, carbon cycling") is the curricular home for this material.

## Careers in aquatic microbiology

The work behind this game took many kinds of expertise. Each is a career that students in Manitoba can follow.

- **Field and lake scientists** plan sampling, run boats and ice camps, filter water and record metadata (site, depth, date, temperature, nutrients). Without careful metadata, sequences cannot be interpreted.
- **Laboratory technologists** extract DNA, prepare sequencing libraries and run nanopore sequencers, controlling for contamination with blanks.
- **Bioinformaticians** assemble reads, bin genomes, judge quality and annotate genes on high-performance computers. Chapter 12 describes that pipeline step by step.
- **Water-treatment operators and drinking-water officers** run plants, monitor raw water for algae and toxins, and decide on treatment changes. These are certified, skilled positions in every Manitoba municipality.
- **Environmental chemists and toxicologists** measure microcystins, hydrocarbons and nutrients at parts-per-billion levels and judge risk.
- **Oil-spill and Arctic marine scientists** design experiments like the Churchill tanks and advise on spill response under ice.
- **Public-health and Indigenous community water professionals** link monitoring with community needs. Many northern and First Nations communities run their own water monitoring programs.
- **Science educators and communicators** turn data into teaching resources such as this book and game.

SCI.10.C.1 suggests that students "analyze local water bodies for signs of eutrophication (nitrates, phosphates, algae) and recommend community or school-based mitigation strategies". That exercise is a small version of what these professionals do every season.

!!! curriculum "Manitoba curriculum"
    **Grade 7.** 7-1-14: "Identify beneficial and harmful roles played by micro-organisms." Use Cyccy (cleans up oil) and Microcystis (potential toxin maker) as a matched pair. SCI.7.E.23 lists "polluted water" and climate change among changed conditions.
    **Grade 8.** 8-4-15: "how and why water may need to be treated… Include: filtration, settling, chlorination, fluoridation"; 8-4-17: "substances that may pollute water… ways to reduce or eliminate effects."
    **Grade 9.** SCI.9.E.22: adaptation in infectious diseases, including antibiotics and antibiotic resistance. Use the beta-lactamase statistic to show why gene presence is not clinical resistance.
    **Grade 10.** SCI.10.E.21 names "lake eutrophication"; SCI.10.E.14 covers greenhouse gas emissions and carbon cycling; S2-1-02 covers factors that disturb biogeochemical cycles; the C.1 example on analysing local water bodies for eutrophication.
    **Grade 11 Chemistry.** C11-4-13 (ppm, ppb) and C11-4-19 (treating a water supply; allowable concentrations).
    **Current Topics in the Sciences 30S.** GLO B5, "actions that promote a sustainable environment, society, and economy", fits a unit on blooms or Arctic oil.

!!! try "Try it in the game"
    Open [[slide:sea-a]], then [[slide:sea-b]], then [[slide:sea-g]]. On each, find Sully and note its share of the drop. Open its card and chat: ask, at the advanced level, why it might bloom in oiled tanks, and check its answer against the genome facts in this chapter. Then open [[slide:group-d]], find the *Microcystis* cells and ask what the genome can and cannot tell us about toxins.

## Check your understanding

1. Explain why a 76%-similar microcystin cluster in a MAG is strong evidence of toxin *potential* but no evidence of toxin *concentration*. Which measurement would you use for the second, and in what units would it be reported?
2. 587 of 939 on-slide MAGs carry a "lactamase" annotation. Give two reasons this does not imply widespread clinical antibiotic resistance in Manitoba waters.
3. Sulfurimonas rose from 0.16% of cells in clean tanks to 39.3% in the 2025 oiled tanks, yet it lacks hydrocarbon-degradation genes. Propose a mechanism and an experiment to test it.
4. Why does the game call Cycloclasticus a methane eater, and why is that label probably wrong? What does this teach about rule-based trait calls?
5. No methanogen appears on any slide, yet lakes emit methane. Reconcile these facts using the sampling design.
6. Name three careers that would be needed to run a bloom-monitoring program on Lake Winnipeg, and the skill each brings.

## References

- Bastviken D, Tranvik LJ, Downing JA, et al. (2011). Freshwater methane emissions offset the continental carbon sink. *Science* 331(6013):50. [doi:10.1126/science.1196808](https://doi.org/10.1126/science.1196808)
- Bishop SL, Kerkovius JK, Menard F, et al. (2018). N-β-Methylamino-L-Alanine and its naturally occurring isomers in cyanobacterial blooms in Lake Winnipeg. *Neurotox Res* 33(1):133-142. [doi:10.1007/s12640-017-9820-z](https://doi.org/10.1007/s12640-017-9820-z)
- Christiansen G, Fastner J, Erhard M, et al. (2003). Microcystin biosynthesis in *Planktothrix*: genes, evolution, and manipulation. *J Bacteriol* 185(2):564-572. [doi:10.1128/JB.185.2.564-572.2003](https://doi.org/10.1128/JB.185.2.564-572.2003)
- Dyksterhouse SE, Gray JP, Herwig RP, et al. (1995). *Cycloclasticus pugetii* gen. nov., sp. nov., an aromatic hydrocarbon-degrading bacterium from marine sediments. *Int J Syst Bacteriol* 45(1):116-123. [doi:10.1099/00207713-45-1-116](https://doi.org/10.1099/00207713-45-1-116)
- Erratt KJ, Creed IF, Lobb DA, et al. (2023). Climate change amplifies the risk of potentially toxigenic cyanobacteria. *Glob Chang Biol* 29(18):5240-5249. [doi:10.1111/gcb.16838](https://doi.org/10.1111/gcb.16838)
- Ettwig KF, Butler MK, Le Paslier D, et al. (2010). Nitrite-driven anaerobic methane oxidation by oxygenic bacteria. *Nature* 464(7288):543-548. [doi:10.1038/nature08883](https://doi.org/10.1038/nature08883)
- Hazen TC, Dubinsky EA, DeSantis TZ, et al. (2010). Deep-sea oil plume enriches indigenous oil-degrading bacteria. *Science* 330(6001):204-208. [doi:10.1126/science.1195979](https://doi.org/10.1126/science.1195979)
- Jacquemot L, Vigneron A, Tremblay JÉ, et al. (2022). Contrasting sea ice conditions shape microbial food webs in Hudson Bay (Canadian Arctic). *ISME Commun* 2(1):104. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
- Kleindienst S, Seidel M, Ziervogel K, et al. (2015). Chemical dispersants can suppress the activity of natural oil-degrading microorganisms. *Proc Natl Acad Sci U S A* 112(48):14900-14905. [doi:10.1073/pnas.1507380112](https://doi.org/10.1073/pnas.1507380112)
- Mason OU, Hazen TC, Borglin S, et al. (2012). Metagenome, metatranscriptome and single-cell sequencing reveal microbial response to Deepwater Horizon oil spill. *ISME J* 6(9):1715-1727. [doi:10.1038/ismej.2012.59](https://doi.org/10.1038/ismej.2012.59)
- McKindles KM, Zimba PV, Chiu AS, et al. (2019). A multiplex analysis of potentially toxic cyanobacteria in Lake Winnipeg during the 2013 bloom season. *Toxins (Basel)* 11(10):587. [doi:10.3390/toxins11100587](https://doi.org/10.3390/toxins11100587)
- Redmond MC, Valentine DL (2012). Natural gas and temperature structured a microbial community response to the Deepwater Horizon oil spill. *Proc Natl Acad Sci U S A* 109(50):20292-20297. [doi:10.1073/pnas.1108756108](https://doi.org/10.1073/pnas.1108756108)
- Schindler DW (1974). Eutrophication and recovery in experimental lakes: implications for lake management. *Science* 184(4139):897-899. [doi:10.1126/science.184.4139.897](https://doi.org/10.1126/science.184.4139.897)
- Schindler DW, Hecky RE, Findlay DL, et al. (2008). Eutrophication of lakes cannot be controlled by reducing nitrogen input: results of a 37-year whole-ecosystem experiment. *Proc Natl Acad Sci U S A* 105(32):11254-11258. [doi:10.1073/pnas.0805108105](https://doi.org/10.1073/pnas.0805108105)
- Schindler DW, Hecky RE, McCullough GK (2012). The rapid eutrophication of Lake Winnipeg: greening under global change. *J Great Lakes Res* 38(S3):6-13. [doi:10.1016/j.jglr.2012.04.003](https://doi.org/10.1016/j.jglr.2012.04.003)
- Tillett D, Dittmann E, Erhard M, et al. (2000). Structural organization of microcystin biosynthesis in *Microcystis aeruginosa* PCC7806: an integrated peptide-polyketide synthetase system. *Chem Biol* 7(10):753-764. [doi:10.1016/s1074-5521(00)00021-1](https://doi.org/10.1016/s1074-5521%2800%2900021-1)

[^schindler2012]: Schindler et al. (2012). *J Great Lakes Res*. [doi:10.1016/j.jglr.2012.04.003](https://doi.org/10.1016/j.jglr.2012.04.003)
[^schindler1974]: Schindler (1974). *Science*. [doi:10.1126/science.184.4139.897](https://doi.org/10.1126/science.184.4139.897)
[^schindler2008]: Schindler et al. (2008). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.0805108105](https://doi.org/10.1073/pnas.0805108105)
[^erratt2023]: Erratt et al. (2023). *Glob Chang Biol*. [doi:10.1111/gcb.16838](https://doi.org/10.1111/gcb.16838)
[^tillett2000]: Tillett et al. (2000). *Chem Biol*. [doi:10.1016/s1074-5521(00)00021-1](https://doi.org/10.1016/s1074-5521%2800%2900021-1)
[^christiansen2003]: Christiansen et al. (2003). *J Bacteriol*. [doi:10.1128/JB.185.2.564-572.2003](https://doi.org/10.1128/JB.185.2.564-572.2003)
[^mckindles2019]: McKindles et al. (2019). *Toxins (Basel)*. [doi:10.3390/toxins11100587](https://doi.org/10.3390/toxins11100587)
[^bishop2018]: Bishop et al. (2018). *Neurotox Res*. [doi:10.1007/s12640-017-9820-z](https://doi.org/10.1007/s12640-017-9820-z)
[^hazen2010]: Hazen et al. (2010). *Science*. [doi:10.1126/science.1195979](https://doi.org/10.1126/science.1195979)
[^mason2012]: Mason et al. (2012). *ISME J*. [doi:10.1038/ismej.2012.59](https://doi.org/10.1038/ismej.2012.59)
[^redmond2012]: Redmond and Valentine (2012). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.1108756108](https://doi.org/10.1073/pnas.1108756108)
[^kleindienst2015]: Kleindienst et al. (2015). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.1507380112](https://doi.org/10.1073/pnas.1507380112)
[^dyksterhouse1995]: Dyksterhouse et al. (1995). *Int J Syst Bacteriol*. [doi:10.1099/00207713-45-1-116](https://doi.org/10.1099/00207713-45-1-116)
[^bastviken2011]: Bastviken et al. (2011). *Science*. [doi:10.1126/science.1196808](https://doi.org/10.1126/science.1196808)
[^ettwig2010]: Ettwig et al. (2010). *Nature*. [doi:10.1038/nature08883](https://doi.org/10.1038/nature08883)
[^jacquemot2022]: Jacquemot et al. (2022). *ISME Commun*. [doi:10.1038/s43705-022-00192-7](https://doi.org/10.1038/s43705-022-00192-7)
