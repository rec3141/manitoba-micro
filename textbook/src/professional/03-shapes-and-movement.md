---
title: Shapes and movement
chapter: 3
curriculum: [SCI.3.E.14, SCI.4.E.13, 4-1-04, SCI.6.E.3, SCI.6.E.14, 6-1-03, SCI.7.D.3, SCI.8.E.6, SCI.8.E.19, SCI.8.E.20]
---

# Shapes and movement

The first thing anyone notices under a microscope is shape, and the second is movement. For a century, bacterial
classification leaned heavily on both: cocci, rods and spirals, motile or not, flagella at one pole or all over. Shape
and motility are poor guides to ancestry (rods occur in nearly every phylum), but they are excellent guides to how a
cell makes a living. This chapter describes the main bacterial and archaeal morphologies, the physics of moving
through water at the scale of a micrometre, the three main ways aquatic prokaryotes move (swimming, gliding and
twitching) and the one way many of them avoid moving at all (adjusting buoyancy). Throughout, it compares textbook
biology with what the 939 genomes in Manitoba Micro say, and spells out how the game turns genes into drawn shapes
and motions.

## A catalogue of shapes

The common morphologies are:

- **Cocci**: spheres, alone or in pairs, chains, tetrads or clusters. A sphere minimizes surface area for a given
  volume.
- **Rods** (bacilli): cylinders with rounded ends. Rod shape in most bacteria depends on the actin-like protein MreB,
  which directs peptidoglycan insertion along the cylinder, while the tubulin-like FtsZ ring defines the division site.
- **Curved rods** (vibrios) and **spirals** (spirilla): rigid helices that rotate like corkscrews when the cell swims.
- **Spirochetes**: flexible helical cells whose flagella run inside the periplasm, so that the whole body rotates.
- **Filaments**: chains of cells that remain attached after division, as in many cyanobacteria. Some filamentous
  cyanobacteria glide; others float.
- **Prosthecate and stalked cells**: cells with extensions of the cell envelope ([[term:prostheca|prosthecae]]), which increase surface
  area for nutrient uptake and can anchor the cell to surfaces.
- **Budding cells**: cells that divide asymmetrically by producing a bud, as in many Planctomycetota.
- **Pleomorphic and ultra-small cells**: irregular shapes, common in archaea and in the Patescibacteria.

Shape is an adaptation, not an accident. Elongation increases surface-to-volume ratio and, for a swimmer, improves
directional stability; curvature helps some cells swim through viscous gels; filaments and colonies are harder for
small grazers to ingest; prosthecae let a cell enlarge its absorbing surface without enlarging its cytoplasm. Colony
formation, as in the round cells of *Microcystis* embedded in mucilage, changes a cell's ecology entirely: a colony of
thousands of cells sinks or floats as a unit and escapes grazers that eat single cells.

!!! caveat "Caveat: in the game, shape is inferred from lineage"
    No microbe in Manitoba Micro has been looked at. `tools/build_slides.py` assigns each MAG a body from its GTDB
    lineage: a phylum template (Pseudomonadota and Bacteroidota rods, Actinomycetota curved rods, Verrucomicrobiota
    cocci, Planctomycetota budding cells, Patescibacteriota tiny cells, Thermoproteota "squircles"), overridden by
    class, order, family and genus tables where the template would be wrong (the class Phycisphaerae as cocci; nine
    filamentous cyanobacterial families as threads; *Planktothrix* and three related genera as long filaments;
    *Prosthecobacter* as stalked; *Pelagibacter* as a thin curved rod). The result is that rods dominate the game:
    196 of 335 freshwater and 501 of 604 marine MAGs are drawn as rods (counting those that take a rod from a catalogue
    entry), partly because the two largest phylum
    templates are rods. That is broadly realistic for bacterioplankton, but it is a model, not an observation. Some
    individual drawings are certainly wrong.

## Life at low Reynolds number

Moving through water is a different problem for a bacterium than for a fish. The ratio of inertial to viscous forces
on an object moving through a fluid is the [[term:Reynolds number]],

Re = ρ v L / μ

where ρ is the fluid density, v the speed, L the size and μ the dynamic viscosity. A person swimming has
Re ≈ 10⁴ to 10⁶. Tracking of single *Escherichia coli* cells in three dimensions measured swimming runs at speeds of tens of
micrometres per second[^berg1972]. A 1 µm bacterium swimming at 30 µm s⁻¹ in water (ρ = 1,000 kg m⁻³, μ = 10⁻³ Pa s) has Re ≈ 3 × 10⁻⁵.
The consequences follow from these numbers, and Edward Purcell set them out in a well-known lecture, "Life at low
Reynolds number" (a theoretical essay rather than an experiment). Inertia is
irrelevant: a bacterium that stops pushing coasts for a distance smaller than the diameter of an atom. Motion is
instantly proportional to force, and a stroke that is merely reversed (like a scallop opening and closing its shell)
produces no net displacement, the so-called scallop theorem. Effective swimmers must therefore use non-reciprocal
motions, such as the continuous rotation of a helical flagellum.

Purcell also asked why bacteria swim at all, given that stirring cannot help them at this scale. Small molecules
diffuse with coefficients around 10⁻⁵ cm² s⁻¹; to outrun diffusion and reach new water a cell must move a distance of
order D / v, which for v = 30 µm s⁻¹ is about 30 µm, many body lengths. A cell does not swim to bring food to its
surface faster (diffusion does that), but to find regions where food is more concentrated. Swimming, in other words,
only makes sense together with a sensory system that steers it, [[term:chemotaxis]].

The cell itself diffuses too. A sphere of radius 0.5 µm in water at room temperature has a [[term:Brownian motion|Brownian]] diffusion
coefficient of about 0.4 µm² s⁻¹, so in one second it wanders roughly a micrometre in a random direction. The game's
"drift" motion is a gentle version of this wander.

## Swimming with flagella

The bacterial [[term:flagellum]] is a helical filament of flagellin, several micrometres long and about 20 nm thick,
attached through a flexible hook to a rotary motor embedded in the cell envelope. The motor is driven by the flow of
protons (or, in some marine bacteria, sodium ions) across the cytoplasmic membrane, and it can rotate at
hundreds of revolutions per second, switching between counterclockwise and clockwise rotation. Archaea swim with an
unrelated structure, the [[term:archaellum]], which is built like a type IV pilus and powered by ATP hydrolysis.

### Run and tumble

Howard Berg and Douglas Brown tracked individual *Escherichia coli* cells in three dimensions and showed that they
alternate between straight "runs" lasting about a second and brief "tumbles" lasting about a tenth of a second, during
which the cell reorients randomly[^berg1972]. When the motors rotate counterclockwise, the several flagella distributed
over the cell surface (a [[term:peritrichous]] arrangement) bundle together and push the cell forward; when one or more motors
switch to clockwise, the bundle flies apart and the cell tumbles. Chemotaxis works by modulating the tumble
frequency: when a cell senses that attractant concentration is increasing, it suppresses tumbling and its runs get
longer, producing a biased random walk up the gradient. The sensing is temporal, comparing the present with the last
few seconds, because a cell is too small to measure a useful concentration difference along its own length.

### Run, reverse and flick

Many aquatic bacteria have a single polar flagellum rather than many. They cannot tumble in the *E. coli* sense.
High-speed tracking of the marine bacterium *Vibrio alginolyticus* showed a three-step cycle: a forward run, a
backward run when the motor reverses, and a "flick" at the start of the next forward run, when buckling of the
flexible hook turns the cell by about 90°[^xie2011]. The flagellum thus serves both as propeller and as rudder.

The game implements both strategies. In `js/world.js`, a swimmer with a polar flagellum follows a run-reverse-flick
cycle; a peritrichous swimmer (only one MAG in the game, the freshwater *Exiguobacterium* [[mag:dastool-metabat_10050]])
follows run and tumble. Run speeds are set at 25 µm s⁻¹ per unit of the taxon's speed parameter. The tumble has been
deliberately slowed from about 0.1 s to 0.8 s so that players can see it, an honest distortion of the real timescale.

!!! fact "Did you know?"
    The game's fastest movers are the Bdellovibrionota, drawn as darting curved cells. Their best-known relative,
    *Bdellovibrio*, is a predator that swims into other bacteria and replicates inside them. In the Lake Winnipeg MAG
    [[mag:dastool-semibin_057]], KofamScan found all 10 of 10 flagellum markers but only 1 of 6 chemotaxis markers,
    so it almost certainly has a flagellum but its steering system is unusual or unannotated.

## Gliding and twitching

Many bacteria move over surfaces without flagella. [[term:gliding motility]] in the phylum Bacteroidota is
mechanistically unique. In *Flavobacterium johnsoniae*, the 669 kDa surface adhesin SprB forms thin filaments about
150 nm long that move toward the cell poles at about 2 µm s⁻¹ along an apparently closed, left-handed helical loop.
When SprB attaches to the substratum, the cell body is pushed forward and rotated; the motion stops when the proton
gradient across the membrane is dissipated[^nakane2013]. The machinery depends on the Gld and Spr proteins, and genes
for them are the basis on which the game identifies gliders.

Gliding matters in water because so much microbial life happens on particles: marine snow, sinking algal aggregates,
cyanobacterial colonies, detritus. A glider can move across the surface of a particle, colonizing it and following
gradients of the polymers it degrades. Bacteroidota are the archetypal polymer degraders of aquatic systems
(Chapter 4), and it is no coincidence that they glide.

[[term:type IV pilus|Type IV pili]] provide a different surface motility, [[term:twitching motility]]: the pilus extends, sticks, and then
retracts by depolymerization, dragging the cell forward. Related pilus systems (Flp or Tad pili) mediate attachment to
surfaces, and type IV pili also take up DNA during natural transformation. A long list of pilus genes is therefore
evidence for surface association more than for movement as such.

## Floating: gas vesicles

For a photosynthetic cell, staying in the light matters more than swimming fast. [[term:gas vesicle|Gas vesicles]] are hollow, rigid,
protein-walled structures, spindle- or cylinder-shaped and typically less than a tenth of a micrometre wide, that are
permeable to gas but exclude liquid water. Clusters of gas vesicles reduce cell density below that of water. By
making more vesicles, or by accumulating dense carbohydrate during photosynthesis that counteracts them, a cell or
colony can regulate its buoyancy and move up and down the water column, often more economically than by swimming. The
main structural protein is GvpA; a dozen or so other *gvp* genes are needed to build and shape the vesicles.

Gas vesicles are the reason why some cyanobacterial blooms appear as surface scums. In the game,
[[mag:dastool-vamb_534]], a MAG of the bloom-forming filamentous cyanobacterium *Planktothrix agardhii*, carries 11
gas vesicle genes and 33 photosystem genes; it is the single most abundant microbe on [[slide:group-c]], at 6.5% of
the reconstructed community. [[mag:dastool-lorbin_032|The Microcystis MAG]] on [[slide:group-d]], a colonial
bloom-former, likewise carries 11 gas vesicle genes. Neither has a flagellum: both rely on buoyancy. Gas vesicles are
not confined to cyanobacteria. A Planctomycetota MAG from the Manitoba lakes, [[mag:dastool-lorbin_072]], has gas
vesicle genes *gvpA*, *gvpJ* and *gvpK* alongside 9 of 10 flagellum markers and all six chemotaxis markers; whether its
three *gvp* genes make functional vesicles is unknown.

!!! note "Grade 6 buoyancy"
    SCI.6.E.3 (buoyancy and density) has a natural microbial example here: a gas vesicle works like a submarine's
    ballast tank, lowering the average density of the cell so that it floats. Students can model this with a dropper
    in a sealed bottle (a Cartesian diver).

## From genes to motion in the game

Each microbe's movement in Manitoba Micro is decided by the function `genotype()` in `tools/build_slides.py`, from two
independent annotations: KofamScan matches to KEGG orthologues (counted as markers present out of a fixed list, such as
10 flagellum markers) and Bakta product names and Pfam domains (counted as raw gene numbers)[^kofam][^bakta]. The rules
are:

- **Flagellum**: at least 6 of 10 KofamScan flagellum markers (8 for Bacteroidota), or, outside the Bacteroidota, at
  least 6 Bakta flagellar genes together with a flagellin or motor gene. Bacteroidota glide, so stray flagellin
  annotations there are not enough: 28 Bacteroidota MAGs in the game have Bakta flagellin hits but are not drawn
  with a flagellum.
- **Gliding**: at least 3 Bakta gliding-motility genes. A Bacteroidota MAG that glides loses any flagellum call.
- **Chemotaxis**: at least 4 KofamScan or 4 Bakta chemotaxis genes.
- **Pili**: at least 3 of 5 KofamScan pilus markers or at least 6 Bakta pilus genes.
- **Gas vesicles**: at least 3 Bakta gas vesicle genes.
- **Drifter**: none of flagellum, gliding or pili.

The thresholds matter. The *Microcystis* MAG has 7 Bakta "flagellar" genes but no flagellin or motor and no KofamScan
flagellum markers, so it is correctly drawn without a flagellum; cyanobacteria of this genus are not known to swim.
In the other direction, an archaeon, [[mag:sea-binette_397]] (Marine Group II), has four Bakta hits to three bacterial
gliding proteins (GldK, GldM, GldN) and is therefore drawn as a glider. These may be misannotations or contamination;
how this archaeon really moves is unknown. A rule tuned on typical cases will always misfire somewhere.

Across the game, 284 MAGs are drawn with flagella, 219 of them Pseudomonadota; 256 glide, and 253 of those are
Bacteroidota; 251 are drifters, mostly Pseudomonadota (102) and Actinomycetota (73), the latter including the small,
streamlined freshwater *Nanopelagicus* relatives. Of the 284 swimmers, 168 also carry the chemotaxis call. Weighted by
abundance on each slide, the contrast between habitats is striking: on the open-lake [[slide:group-a]] and
[[slide:group-b]] slides, drifters make up 62% and 75% of the community and swimmers only 8 to 10%, whereas on the
Churchill oil-spill tanks ([[slide:sea-b]]) swimmers make up 67%. On the bloom lakes ([[slide:group-d]]) and the
Arctic green layer ([[slide:sea-e]]), gliders are about half the community, consistent with abundant particles and
algal polymers to colonize. Open, dilute water favours small passive cells; particle-rich, patchy water favours
motility.

## Staying put: attachment, stalks and hitchhikers

Not moving is a strategy too. Many aquatic bacteria spend part of their lives attached to particles, to algae or to
other cells, and their genomes show it. The *Prosthecobacter* MAG [[mag:dastool-comebin_224]], the fifth most abundant
microbe on [[slide:group-c]] (2.9% of the community), has no flagellar genes but 19 pilus-related genes, including the
retraction ATPase PilT, and a homologue of the gliding protein MglA. Named *Prosthecobacter* species from fresh water
are described with a prostheca, and the game draws this MAG as a stalked cell from the genus table. Its genome suggests
a cell that attaches to surfaces and may twitch along them.

At the extreme are the Patescibacteria, drawn as tiny cells that "hitch" a ride on neighbours: 12 freshwater and 11
marine MAGs. [[mag:sea-binette_904]] has nine pilus-related genes and no flagellar or chemotaxis genes in a genome that
is 99% complete, so here the absence of motility genes is fairly convincing. Electron microscopy of related groundwater
cells shows pili-like structures that may mediate contact with other organisms[^luef2015], and their reduced genomes
lack many biosynthetic pathways, suggesting dependence on partners[^brown2015]. In the game, a hitchhiker's position is
tied to a host cell in the same patch of coverslip; which host it really uses is unknown for every one of these MAGs.

![How the game assigns motility: lineage gives the template, marker-gene rules give the motion](figures/professional-03-motility-rules.svg)

!!! caveat "Caveat: absence of a gene is weak evidence"
    A MAG that is 75% complete lacks, on average, a quarter of its genes. A "drifter" call for such a MAG means only
    that no motility genes were found in the part of the genome that was recovered. Flagellar genes sit in large
    clusters, so missing them by chance is less likely than missing a single gene, but a partial MAG cannot prove
    that a cell is non-motile. Presence is stronger evidence than absence, and even presence shows only genetic
    potential: many bacteria regulate flagellum synthesis tightly and swim only under some conditions.

!!! curriculum "Manitoba curriculum"
    **Gr 3:** SCI.3.E.14, "classification systems help science make sense of the large diversity of life on Earth":
    sort game microbes by shape and by how they move.
    **Gr 4:** SCI.4.E.13 ("every living organism has adapted to survive in a specific habitat") and legacy 4-1-04
    (physical and behavioural adaptations): gas vesicles in bloom-formers, gliding on particles, drifting in dilute
    open water.
    **Gr 6:** SCI.6.E.3 (buoyancy and density), with gas vesicles as the hook; SCI.6.E.14 (physical traits, taxonomy,
    dichotomous key) and legacy 6-1-03 (build and use a classification key) for a shape-and-motility key.
    **Gr 7:** SCI.7.D.3, models as "metaphorical representations": the game's motions are models with stated
    distortions (slowed tumbles, inferred shapes).
    **Gr 8:** SCI.8.E.20 (specialized structures, including cell wall and cell membrane) for flagella, pili and gas
    vesicles as prokaryotic structures; SCI.8.E.19 (ideal conditions for growth) for why swimmers steer toward food;
    SCI.8.E.6 (water's properties) together with the Grade 8 matter big idea, which includes viscosity, for low
    Reynolds number.
    **Senior years:** Physics 40S Dynamics can treat drag at low Reynolds number as a quantitative extension.

!!! try "Try it in the game"
    On [[slide:sea-b]], zoom to 1,000× and watch swimmers such as [[mag:sea-binette_202]] (*Sulfurimonas*, the most
    abundant microbe on that slide). Time a few runs and reversals with a stopwatch, then compare the cycle with a
    glider on [[slide:sea-e]] and with drifters on [[slide:group-b]]. Open each microbe's card and check which genes
    the motion is based on. Find one case where you think the game's motion might be wrong, and say what evidence
    would settle it.

!!! think "Think about it"
    On the open-lake slides most of the community drifts, while on the oil-spill tanks most cells swim. Propose two
    hypotheses for this difference, one about resources and one about the organisms' life histories, and describe a
    measurement that could tell them apart.

## Check your understanding

1. Calculate the Reynolds number for a 2 µm cell swimming at 50 µm s⁻¹ in water. What does the value imply about
   coasting and about reciprocal swimming strokes?
2. Explain how temporal sensing and modulation of tumbling let *E. coli* climb a chemical gradient. How does a
   bacterium with a single polar flagellum change direction instead?
3. Describe the SprB-based gliding machinery of *Flavobacterium* and explain why gliding suits polymer-degrading
   Bacteroidota.
4. Why do many bloom-forming cyanobacteria regulate buoyancy rather than swim? Use the *Planktothrix* MAG as an
   example.
5. The game calls [[mag:sea-binette_397]] a glider and the *Microcystis* MAG a non-swimmer despite seven
   "flagellar" genes. Explain both calls from the rules in `genotype()`, and say which you find more trustworthy.
6. A drifter MAG is 70% complete. What can and cannot be concluded about its motility?


## References

- Aramaki T, Blanc-Mathieu R, Endo H, et al. (2020). KofamKOALA: KEGG Ortholog assignment based on profile HMM and adaptive score threshold. *Bioinformatics* 36(7):2251-2252. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
- Berg HC, Brown DA (1972). Chemotaxis in Escherichia coli analysed by three-dimensional tracking. *Nature* 239(5374):500-4. [doi:10.1038/239500a0](https://doi.org/10.1038/239500a0)
- Brown CT, Hug LA, Thomas BC, et al. (2015). Unusual biology across a group comprising more than 15% of domain Bacteria. *Nature* 523(7559):208-11. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
- Luef B, Frischkorn KR, Wrighton KC, et al. (2015). Diverse uncultivated ultra-small bacterial cells in groundwater. *Nat Commun* 6:6372. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
- Nakane D, Sato K, Wada H, et al. (2013). Helical flow of surface protein required for bacterial gliding motility. *Proc Natl Acad Sci U S A* 110(27):11145-50. [doi:10.1073/pnas.1219753110](https://doi.org/10.1073/pnas.1219753110)
- Schwengers O, Jelonek L, Dieckmann MA, et al. (2021). Bakta: rapid and standardized annotation of bacterial genomes via alignment-free sequence identification. *Microb Genom* 7(11). [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
- Xie L, Altindal T, Chattopadhyay S, et al. (2011). Bacterial flagellum as a propeller and as a rudder for efficient chemotaxis. *Proc Natl Acad Sci U S A* 108(6):2246-2251. [doi:10.1073/pnas.1011953108](https://doi.org/10.1073/pnas.1011953108)

[^berg1972]: Berg and Brown (1972). *Nature*. [doi:10.1038/239500a0](https://doi.org/10.1038/239500a0)
[^xie2011]: Xie et al. (2011). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.1011953108](https://doi.org/10.1073/pnas.1011953108)
[^nakane2013]: Nakane et al. (2013). *Proc Natl Acad Sci U S A*. [doi:10.1073/pnas.1219753110](https://doi.org/10.1073/pnas.1219753110)
[^kofam]: Aramaki et al. (2020). *Bioinformatics*. [doi:10.1093/bioinformatics/btz859](https://doi.org/10.1093/bioinformatics/btz859)
[^bakta]: Schwengers et al. (2021). *Microb Genom*. [doi:10.1099/mgen.0.000685](https://doi.org/10.1099/mgen.0.000685)
[^luef2015]: Luef et al. (2015). *Nat Commun*. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
[^brown2015]: Brown et al. (2015). *Nature*. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
