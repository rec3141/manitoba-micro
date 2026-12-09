---
title: Looking closely
chapter: 2
curriculum: [SCI.4.E.4, SCI.5.E.13, SCI.6.C.2, 7-1-13, SCI.7.D.3, 8-1-04, 8-1-06, 8-2-12, 8-2-13, SCI.8.E.20]
---

# Looking closely

Microbiology began with a lens. In a letter dated 9 October 1676 and published in the *Philosophical Transactions*
the following year, Antonie van Leeuwenhoek described "little animals" he had seen in rain water, well water, sea water,
snow water and water in which pepper had been steeped[^leeuwenhoek1677]. His instruments were single, tiny,
hand-ground lenses held close to the eye, and some of what he described was almost certainly bacteria. For the next
three centuries, what microbiologists knew about the diversity of microbes was largely what they could see and grow.
Today the balance has shifted to DNA, but microscopy remains the only way to see where a cell is, what shape it has,
what it is attached to and whether it is moving. It is also the main independent check on the inferences that a
genome-only resource such as Manitoba Micro makes about shape and motility.

This chapter covers the physics of the light microscope, the main contrast and staining methods, fluorescence and
super-resolution techniques, electron microscopy, and finally how the game's zoom and drawn cells relate to what a real
microscope would show.

## Magnification is cheap; resolution is not

A compound microscope forms a real, magnified image with an objective lens and enlarges it again with an eyepiece.
Total [[term:magnification]] is the product of the two: a 40× objective with a 10× eyepiece gives 400×, a 100×
oil-immersion objective with the same eyepiece gives 1,000×. Magnification alone does not reveal detail. Two points
are distinguishable only if they are farther apart than the [[term:resolution]] limit set by diffraction. For a lens
of [[term:numerical aperture]] NA (the refractive index of the medium between lens and specimen times the sine of the
half-angle of the cone of light the lens accepts), Abbe's limit is

d = λ / (2 NA)

where λ is the wavelength of light. With green light (λ ≈ 550 nm) and the best oil-immersion objectives (NA ≈ 1.4),
d ≈ 0.2 µm. The Rayleigh criterion, d = 0.61 λ / NA, gives a similar number. Magnifying beyond roughly 500 to 1,000
times the NA adds no information, only "empty magnification": the image gets bigger and blurrier.

The consequences for aquatic microbiology are direct. A typical freshwater bacterium is 0.3 to 1 µm across, only one
to five times the resolution limit. At 1,000× you can count such cells and see whether they are rods, cocci or
spirals, but you cannot see their flagella (about 20 nm thick) or internal structure. Cultured cells of the SAR11 clade have volumes of only about 0.01 µm³[^rappe2002], so their width is near the
limit; their abundance was established with molecular
probes rather than by looking at their shape[^morris2002]. The CPR bacteria described in Chapter 1 are smaller still.

!!! note "Light, lenses and the Grade 8 optics unit"
    Resolution is limited by the wave nature of light, not by the quality of the glass. Students who have worked with
    convex lenses in legacy 8-2-12/13 can explore the limit directly: shorter wavelengths (blue or ultraviolet light)
    and higher numerical aperture (oil immersion) both improve resolution, which is why oil is used with the 100×
    objective and why electron microscopes, whose electrons have wavelengths of picometres, resolve far finer detail.

## Seeing transparent cells

Unstained bacteria in water are nearly transparent: their refractive index is only slightly higher than that of water,
so in ordinary [[term:brightfield microscopy|brightfield]] illumination they show little contrast. Several optical tricks convert the small phase
shifts that cells impose on light into differences in brightness.

- **[[term:phase contrast microscopy|Phase contrast]]** uses an annular condenser aperture and a phase plate in the objective to turn phase shifts into
  intensity differences, making living cells appear dark on a grey background. It is the standard method for observing
  motility in wet mounts.
- **Darkfield** illumination blocks the direct beam so that only light scattered by the specimen enters the
  objective. Cells, and even objects below the resolution limit such as flagella bundles or spirochetes, appear as
  bright points on black.
- **Differential interference contrast (DIC)** uses polarized light split into two slightly offset beams to give a
  shadowed, three-dimensional-looking image of larger cells such as diatoms and ciliates.

A [[term:wet mount]] (a drop of water under a coverslip) keeps cells alive and moving, but the volume examined is tiny.
Consider lake water with a million cells per millilitre. At 1,000× a field of view about 180 µm across, through a
20 µm layer of water, contains roughly 5 × 10⁻⁷ mL, so on average fewer than one cell per field. This is why
quantitative aquatic microscopy concentrates cells onto a filter first.

## Stains

Stains add contrast by binding to specific cell components. The [[term:Gram stain]] (crystal violet, iodine, an alcohol rinse
and a safranin counterstain) separates bacteria with a thick peptidoglycan wall, which retain the violet dye
(Gram-positive), from those with a thin wall and an outer membrane, which lose it and take up the pink counterstain
(Gram-negative). It remains a useful first step in clinical microbiology, but it maps imperfectly onto phylogeny, and
for small planktonic cells in natural water it is rarely informative. Negative stains (India ink, nigrosin) colour the
background and leave capsules and cells as bright silhouettes.

For environmental samples the important stains are fluorescent and bind nucleic acids. John Hobbie and colleagues
showed in 1977 that bacteria stained with acridine orange and collected on polycarbonate filters darkened to suppress
background fluorescence could be counted accurately by epifluorescence microscopy[^hobbie1977]. Porter and Feig
introduced [[term:DAPI]], a DNA-specific stain that fluoresces blue under ultraviolet excitation[^porter1980], and Noble and
Fuhrman showed that the very bright stain SYBR Green I makes even virus particles visible as countable points of
light, although they are far below the resolution limit[^noble1998]. These [[term:epifluorescence microscopy|epifluorescence]]
direct counts showed that natural waters contain several orders of magnitude more bacteria than grow as colonies on
agar plates, a discrepancy that was one of the main motivations for culture-independent, DNA-based microbiology.

## Fluorescence in situ hybridization: stains with names

A nucleic-acid stain shows that a cell is there, but not what it is. In 1989 DeLong, Wickham and Pace introduced
"phylogenetic stains": fluorescently labelled oligonucleotide probes complementary to signature regions of 16S
ribosomal RNA, which bind inside fixed, permeabilized cells and identify them at the level of domain, phylum, genus or
even species[^delong1989]. This is [[term:fluorescence in situ hybridization]] (FISH). Because each probe targets
rRNA, the signal depends on ribosome content, and slowly growing planktonic cells with few ribosomes are often too dim
to detect. Catalysed reporter deposition FISH (CARD-FISH) amplifies the signal with horseradish peroxidase and
fluorescent tyramide, raising detection rates for small marine bacteria substantially[^pernthaler2002].

FISH links names to shapes and sizes. It is how microbiologists showed that SAR11 cells make up roughly a third of the cells in
surface ocean water[^morris2002], and it is the natural experiment for testing a
MAG-based claim. If a MAG contains a 16S rRNA gene, a probe can be designed against it, and the cells that light up
can be measured, counted and checked for attachment to particles or to other cells. Many MAGs, however, lack a
complete 16S gene, because ribosomal operons occur in near-identical copies that are hard to assemble and bin. Long
nanopore reads, as used for the game's assemblies, help with this problem but do not remove it.

!!! fact "Did you know?"
    Single-cell genomics can attach a cell size to a genome directly. When single cells are sorted by flow cytometry
    before their DNA is amplified and sequenced, the light-scatter signal recorded for each sorted cell can be
    calibrated to cell diameter, linking genome content and cell size for hundreds of uncultured bacteria, archaea,
    protists and viral particles in one experiment[^stepanauskas2017].

## Beyond the diffraction limit

Two families of methods, recognized by the 2014 Nobel Prize in Chemistry, break the diffraction limit for fluorescent
specimens. Stimulated emission depletion (STED) microscopy, a form of [[term:super-resolution microscopy]], proposed by Hell and Wichmann in 1994, scans the specimen
with an excitation spot surrounded by a doughnut-shaped depletion beam that switches off fluorescence everywhere except
at the very centre, shrinking the effective spot far below λ/2[^hell1994]. Photoactivated localization microscopy
(PALM) and related single-molecule methods switch on a sparse random subset of fluorescent molecules in each frame,
locate each one to a precision of a few tens of nanometres by fitting its blurred image, and build an image from
many thousands of frames[^betzig2006]. Both have been used to map proteins inside bacterial cells, such as cell
division and chemotaxis machinery, which are invisible in conventional light microscopy.

## Electron microscopy

Electron microscopes replace photons with electrons, whose short wavelengths allow resolution in the nanometre range
(and below, in specialized instruments). Transmission electron microscopy (TEM) images thin sections or negatively
stained whole cells; scanning electron microscopy (SEM) images surfaces. Both traditionally require fixation,
dehydration and staining with heavy metals, which can distort cells. Cryo-electron microscopy avoids most of these artefacts: cells are frozen so rapidly that water becomes vitreous
ice, and [[term:cryo-electron tomography]] then images them from many angles to produce a three-dimensional
reconstruction. Applied to CPR bacteria from groundwater that had passed through a 0.2 µm filter, cryogenic TEM
showed cells of consistently small volume (0.009 ± 0.002 µm³) with tightly packed DNA, few densely packed ribosomes
and a variety of pili-like structures that the authors suggest might enable interactions with other
organisms[^luef2015]. Their tiny
size, together with genomes that lack many biosynthetic pathways[^brown2015], is why the game draws
Patescibacteria as tiny cells that "hitchhike" on larger neighbours, a lifestyle inferred for many of their relatives.

Negative-stain TEM is also how flagella, pili and S-layers are classically visualized, and it is the method of choice
for virus particles. Because preparation kills cells, electron microscopy cannot show motility, which must be studied
in living cells by phase contrast, darkfield or high-speed tracking (Chapter 3).

!!! caveat "Caveat: the game's cells are drawn, not imaged"
    No microbe in Manitoba Micro has been photographed. Each body is drawn from a template chosen by lineage in
    `tools/build_slides.py`: a phylum template (for example Pseudomonadota rods 1.4 × 0.6 µm, Actinomycetota curved
    cells 0.9 × 0.4 µm, Patescibacteriota "tiny" cells 0.45 µm across), overridden by class, order, family or genus
    rules where the default would be wrong (filamentous cyanobacterial families, *Planktothrix*, *Prosthecobacter*,
    *Pelagibacter*), and then scaled by (genome size / 3.5 Mb)<sup>0.3</sup>, bounded between 0.75 and 1.4, for
    rods, cocci, curved rods, spore-formers and budding cells. Across the 939 MAGs this gives non-filamentous cell
    lengths from 0.45 to about 3 µm, with a median of 1.4 µm, which is plausible for aquatic bacteria but is not a
    measurement. A genus with no cultured members (most of the code-named genera in Chapter 8) has no measured shape
    at all; its drawing is an educated guess from relatives.

## Counting without looking: flow cytometry

Most routine counts of aquatic bacteria today are made not by eye but by flow cytometry. Stained cells (or, for
cyanobacteria and algae, cells that fluoresce naturally from chlorophyll and phycobilin pigments) flow single-file
through a laser beam, and detectors record forward scatter (related to size), side scatter (related to internal
complexity) and fluorescence for each cell, at thousands of cells per second. With a nucleic-acid stain, bacterial
populations separate into groups with low and high nucleic-acid content; with pigment fluorescence, *Synechococcus*-type
picocyanobacteria separate cleanly from eukaryotic algae. Flow cytometry gives the absolute cell concentration that
sequencing cannot, and combining the two converts relative abundances from metagenomes into estimated cells per
millilitre for each taxon[^props2017]. No such counts were made for the samples behind the game, which is why every
slide displays the same nominal 10⁶ cells mL⁻¹ (Chapter 9).

## Testing the game with a microscope

Because every shape and motion in the game is inferred, each one is a prediction that a microscope could test. A
student project might take three forms.

1. **Shape.** For a MAG with a 16S rRNA gene, design a FISH probe and image the cells it labels. Is the
   *Prosthecobacter* MAG [[mag:dastool-comebin_224]] really stalked? Are the Patescibacteria attached to larger cells?
2. **Motility.** Examine a fresh wet mount by phase contrast within an hour of sampling, and record the fraction of
   cells that swim. The game predicts that swimmers are rare on the open-lake slides and common in the Churchill
   oil-spill tanks (Chapter 3).
3. **Buoyancy.** Gas-vacuolate cyanobacteria such as *Planktothrix* appear as bright, refractile cells in phase
   contrast; applying sudden pressure (tapping a sealed syringe) collapses the vesicles and the refractility
   disappears, a classic demonstration.

Each test can confirm or falsify a specific claim made by the game, and none requires a sequencer.

## How the game's microscope relates to a real one

The game's zoom slider is marked like a teaching microscope, with stops at 4×, 10×, 40×, 100×, 400× and 1,000×, plus a
"magic" stop at about 5,000×. At 1,000× the field of view is 180 µm across, roughly what a real oil-immersion
objective shows, and a scale bar updates as you zoom. The whole slide is modelled as a 75 × 25 mm glass slide with a
6 mm coverslip carrying one million cells, the game's standard abundance of 10⁶ cells per millilitre for one
millilitre of water.

By default the cells are drawn at true size (`CARTOON = 1` in `js/world.js`; a URL option can enlarge them). Two
consequences follow, and both are good teaching points.

First, the game's coverslip is less like a wet mount and more like an epifluorescence filter. One million cells spread
over 36 mm² puts about 28,000 cells on every square millimetre, so that at 1,000× a field holds several hundred
cells. A real wet mount of the same water would show at most one cell per field (see above); to see hundreds you
would filter a millilitre through a membrane and stain it, exactly as Hobbie and colleagues did.

Second, at low magnification the game draws cells as coloured specks and switches to cartoon bodies only when a
typical cell spans a few screen pixels. At the true 1,000× setting, a 0.25 µm-wide *Pelagibacter* cell is close to
the resolution limit and would appear in a real microscope as a barely resolved dot. The "magic" zoom goes beyond what
any light microscope can resolve. It shows cell shapes and appendages that, in reality, you would need super-resolution
fluorescence or an electron microscope to see, and it shows them for living, swimming cells, which no electron
microscope can do. Treat it as a model, in the sense of SCI.7.D.3: a "metaphorical representation" built from data.

Motion is likewise modelled. Swimmers follow a run-and-tumble pattern with run speeds set from 25 µm s⁻¹ per unit of
the taxon's speed parameter; the reorientation pause has been slowed from about 0.1 s in real *E. coli* to 0.8 s so
that players can follow it (Chapter 3).

![Magnification versus resolution: two point sources blur together below the diffraction limit however much the image is enlarged](figures/professional-02-resolution.svg)

!!! curriculum "Manitoba curriculum"
    Microscopy is the most explicit microbe-related skill in the Manitoba curriculum.
    **Gr 4:** SCI.4.E.4/5 (light travels to the eye; reflection) introduce how optical instruments work.
    **Gr 5:** SCI.5.E.13, cells are "observable only with microscope", including the "discovery of cells"; the
    microscope first appears among the Strand C instruments.
    **Gr 6:** SCI.6.C.2 (SI prefixes including *micro*) for micrometres and the scale bar.
    **Gr 7:** legacy 7-1-13, "Demonstrate proper use and care of the microscope to observe micro-organisms. Include:
    preparing wet mounts beginning with the least powerful lens; focussing; drawing specimens; indicating
    magnification." The game's slider reproduces the 4×/10×/40× objective sequence. SCI.7.D.3 ("models are
    metaphorical representations of phenomena") frames the drawn cells and magic zoom.
    **Gr 8:** legacy 8-1-04 (history of cell biology: "invention of the light and electron microscopes, works of
    Robert Hooke, Anton van Leeuwenhoek"), 8-1-06 (microscope use and indicating magnification), 8-2-12/13 (lenses
    in optical instruments; magnifying with a convex lens) and SCI.8.E.20 (cell structures, including cell wall and
    cell membrane, which a prokaryote has, and nucleus and chloroplast, which it lacks).
    **Senior years:** Physics 30S "The Nature of Light" covers the wave optics behind the resolution limit;
    Interdisciplinary Topics in Science 40S (draft) GLO C5 lists microscopes among equipment.

!!! try "Try it in the game"
    Start at the lowest zoom on [[slide:group-b]] and step through 4×, 10×, 40×, 100×, 400× and 1,000×, recording at
    each stop the scale-bar length and the number of microbes in view. Plot cells in view against magnification on
    log-log axes: what slope do you expect if cells are spread evenly? Then find a *Fontibacterium* or *Nanopelagicus*
    cell (two of the most abundant microbes on that slide) and estimate its width from the scale bar. Would you be able
    to see its shape in a real 1,000× microscope?

!!! think "Think about it"
    The game's coverslip carries a million cells on 36 mm². What volume of real lake water, at 10⁶ cells per
    millilitre, would you have to filter onto a 25 mm diameter membrane to get the same density of cells per field?

## Check your understanding

1. Calculate the Abbe resolution limit for blue light (450 nm) with an NA 1.25 objective. Could you resolve two
   SAR11 cells lying side by side?
2. Why are unstained bacteria hard to see in brightfield, and how do phase contrast and darkfield microscopy solve the
   problem?
3. Explain why direct epifluorescence counts of lake bacteria are much higher than plate counts, and why this
   mattered for the development of metagenomics.
4. What does FISH tell you that a DAPI count cannot, and why do small, slowly growing planktonic cells often need
   CARD-FISH?
5. Describe two ways in which the game's microscope differs from what a student would see when examining a wet mount
   of the same water, and one way in which it is faithful.

<!--REFS-->
## References

- Betzig E, Patterson GH, Sougrat R, et al. (2006). Imaging intracellular fluorescent proteins at nanometer resolution. *Science* 313(5793):1642-5. [doi:10.1126/science.1127344](https://doi.org/10.1126/science.1127344)
- Brown CT, Hug LA, Thomas BC, et al. (2015). Unusual biology across a group comprising more than 15% of domain Bacteria. *Nature* 523(7559):208-11. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
- DeLong EF, Wickham GS, Pace NR (1989). Phylogenetic stains: ribosomal RNA-based probes for the identification of single cells. *Science* 243(4896):1360-3. [doi:10.1126/science.2466341](https://doi.org/10.1126/science.2466341)
- Hell SW, Wichmann J (1994). Breaking the diffraction resolution limit by stimulated emission: stimulated-emission-depletion fluorescence microscopy. *Opt Lett* 19(11):780-2. [doi:10.1364/ol.19.000780](https://doi.org/10.1364/ol.19.000780)
- Hobbie JE, Daley RJ, Jasper S (1977). Use of nuclepore filters for counting bacteria by fluorescence microscopy. *Appl Environ Microbiol* 33(5):1225-8. [doi:10.1128/aem.33.5.1225-1228.1977](https://doi.org/10.1128/aem.33.5.1225-1228.1977)
- Luef B, Frischkorn KR, Wrighton KC, et al. (2015). Diverse uncultivated ultra-small bacterial cells in groundwater. *Nat Commun* 6:6372. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
- Morris RM, Rappé MS, Connon SA, et al. (2002). SAR11 clade dominates ocean surface bacterioplankton communities. *Nature* 420(6917):806-10. [doi:10.1038/nature01240](https://doi.org/10.1038/nature01240)
- Noble RT, Fuhrman JA (1998). Use of SYBR Green I for rapid epifluorescence counts of marine viruses and bacteria. *Aquat Microb Ecol* 14:113-118. [doi:10.3354/ame014113](https://doi.org/10.3354/ame014113)
- Pernthaler A, Pernthaler J, Amann R (2002). Fluorescence in situ hybridization and catalyzed reporter deposition for the identification of marine bacteria. *Appl Environ Microbiol* 68(6):3094-101. [doi:10.1128/AEM.68.6.3094-3101.2002](https://doi.org/10.1128/AEM.68.6.3094-3101.2002)
- Porter KG, Feig YS (1980). The use of DAPI for identifying and counting aquatic microflora. *Limnol Oceanogr* 25(5):943-948. [doi:10.4319/lo.1980.25.5.0943](https://doi.org/10.4319/lo.1980.25.5.0943)
- Props R, Kerckhof FM, Rubbens P, et al. (2017). Absolute quantification of microbial taxon abundances. *ISME J* 11(2):584-587. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
- Rappé MS, Connon SA, Vergin KL, et al. (2002). Cultivation of the ubiquitous SAR11 marine bacterioplankton clade. *Nature* 418(6898):630-3. [doi:10.1038/nature00917](https://doi.org/10.1038/nature00917)
- Stepanauskas R, Fergusson EA, Brown J, et al. (2017). Improved genome recovery and integrated cell-size analyses of individual uncultured microbial cells and viral particles. *Nat Commun* 8(1):84. [doi:10.1038/s41467-017-00128-z](https://doi.org/10.1038/s41467-017-00128-z)
- van Leeuwenhoek A (1677). Observations, communicated to the publisher by Mr. Antony van Leewenhoeck, in a Dutch letter of the 9th Octob. 1676 here English'd: concerning little animals by him observed in rain-, well-, sea- and snow-water. *Phil Trans R Soc Lond* 12(133):821-831. [doi:10.1098/rstl.1677.0003](https://doi.org/10.1098/rstl.1677.0003)

[^leeuwenhoek1677]: van Leeuwenhoek (1677). *Phil Trans R Soc Lond*. [doi:10.1098/rstl.1677.0003](https://doi.org/10.1098/rstl.1677.0003)
[^rappe2002]: Rappé et al. (2002). *Nature*. [doi:10.1038/nature00917](https://doi.org/10.1038/nature00917)
[^morris2002]: Morris et al. (2002). *Nature*. [doi:10.1038/nature01240](https://doi.org/10.1038/nature01240)
[^hobbie1977]: Hobbie et al. (1977). *Appl Environ Microbiol*. [doi:10.1128/aem.33.5.1225-1228.1977](https://doi.org/10.1128/aem.33.5.1225-1228.1977)
[^porter1980]: Porter and Feig (1980). *Limnol Oceanogr*. [doi:10.4319/lo.1980.25.5.0943](https://doi.org/10.4319/lo.1980.25.5.0943)
[^noble1998]: Noble and Fuhrman (1998). *Aquat Microb Ecol*. [doi:10.3354/ame014113](https://doi.org/10.3354/ame014113)
[^delong1989]: DeLong et al. (1989). *Science*. [doi:10.1126/science.2466341](https://doi.org/10.1126/science.2466341)
[^pernthaler2002]: Pernthaler et al. (2002). *Appl Environ Microbiol*. [doi:10.1128/AEM.68.6.3094-3101.2002](https://doi.org/10.1128/AEM.68.6.3094-3101.2002)
[^stepanauskas2017]: Stepanauskas et al. (2017). *Nat Commun*. [doi:10.1038/s41467-017-00128-z](https://doi.org/10.1038/s41467-017-00128-z)
[^hell1994]: Hell and Wichmann (1994). *Opt Lett*. [doi:10.1364/ol.19.000780](https://doi.org/10.1364/ol.19.000780)
[^betzig2006]: Betzig et al. (2006). *Science*. [doi:10.1126/science.1127344](https://doi.org/10.1126/science.1127344)
[^luef2015]: Luef et al. (2015). *Nat Commun*. [doi:10.1038/ncomms7372](https://doi.org/10.1038/ncomms7372)
[^brown2015]: Brown et al. (2015). *Nature*. [doi:10.1038/nature14486](https://doi.org/10.1038/nature14486)
[^props2017]: Props et al. (2017). *ISME J*. [doi:10.1038/ismej.2016.117](https://doi.org/10.1038/ismej.2016.117)
