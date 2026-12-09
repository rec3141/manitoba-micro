---
title: Naming and sorting microbes
chapter: 8
curriculum: [B12-4-02, B12-4-03, B12-4-04, B12-4-05, SCI.9.E.24]
---

# Naming and sorting microbes

Open a game card and you might meet *Acidiparvus lacustris*, a microbe with a proper Latin name. Open the next card and
you might meet "UBA955" or "MAG-120531". Why do some microbes get real names and others only codes? This chapter
explains how scientists name living things and how the tree of life is built.
It also explains why most microbes are still waiting for names.

## Ranks: from domain to species

[[term:taxonomy|Taxonomy]] is the science of naming and sorting living things. Since the 1700s, biologists have
used nested ranks, like an address. Each rank holds the ones below it.

Here is the full address of [[mag:dastool-semibin_040]], the top microbe in Lake Winnipeg:

| Rank | Name | What it tells you |
|---|---|---|
| Domain | Bacteria | a prokaryote, not an archaeon |
| Phylum | Acidobacteriota | a large group best known from soil |
| Class | Holophagae | a smaller branch of that phylum |
| Order | Holophagales | |
| Family | Holophagaceae | |
| Genus | *Acidiparvus* | its closest named group |
| Species | *Acidiparvus lacustris* | "lacustris" means "of lakes" |

A species name has two parts, the genus and a species word. This two-part system comes from the Swedish
naturalist [Carl Linnaeus](https://en.wikipedia.org/wiki/Carl_Linnaeus). Names are written in italics in print, with
the genus capitalized.

The endings tell you the rank. The names of these big groups end in "-ota", like Acidobacteriota. Order names end in "-ales", and family names end in "-aceae".
So when you see "Flavobacteriaceae", you know you are looking at a family.

!!! think "Think about it"
    Use the endings to identify the rank of each name: Pseudomonadota, Burkholderiales, Microcoleaceae.
    All three appear on game cards.

## The tree of life

Ranks are a filing system. The real goal is to show how living things are related. Scientists draw this as a
[[term:phylogenetic tree]]. Each branch point is a common ancestor. Two microbes that branch close together share a
recent ancestor.

![A simplified tree of life, with phyla from the game](figures/advanced-08-tree.svg)

Trees used to be built from shapes and chemistry. Today they are built from DNA. Differences in DNA help scientists
infer how lineages are related. Genes change at different rates, though, so dating a split needs extra assumptions.
In the 1970s, Carl Woese's team compared ribosomal RNA and revealed archaea as a separate domain.

In recent trees, the eukaryotes branch from within or beside the archaea. Their closest known archaeal relatives
are a group called the Asgard archaea. Your mitochondria, though, came from a bacterium that moved into that early
cell. So, oddly, an archaeon like [[mag:sea-binette_518]] is in some ways a closer relative of yours than of
[[mag:dastool-maxbin_001]].

## One gene that changed everything

How did Woese compare such different living things? He needed a gene that every cell has and that changes slowly.
He chose the gene for a piece of the ribosome, the cell's protein-building machine.
In bacteria and archaea, it is called the 16S rRNA gene. Every cell needs ribosomes to make
proteins, so the gene is everywhere. Parts of it barely change over billions of years, and other parts change faster.

That one gene is still a workhorse. Many lake surveys read only the 16S gene from every cell in a sample. It is cheap
and quick, and it tells you who is there. It cannot tell you much about what each microbe does. For that you need the
whole genome, which is why the game is built from MAGs.

## Classification keeps changing

Classification is not fixed. It changes when new evidence arrives.

In the 1960s, many textbooks used five kingdoms. All prokaryotes were lumped into one kingdom, the monerans.
Woese's work in the 1970s split them into two domains. Genome studies since 2015 have added dozens of new phyla, such as
the tiny partner bacteria. GTDB itself is updated about once a year, and names can shift between versions.

To a student, this might feel confusing. To a scientist, it is a sign of a healthy field. A classification is a
hypothesis about relationships. Better data lead to a better hypothesis.

## GTDB: a tree built from genomes

Most of the game's microbes have never been grown, so they cannot be studied the old way. Instead, the team used the
Genome Taxonomy Database, or [[term:GTDB]].

GTDB is a tree built from hundreds of thousands of genomes. It uses about 120 genes that nearly all bacteria share.
A program called GTDB-Tk finds those genes in a new MAG, then places it on the tree. The MAG gets the name of the
group it lands in.

GTDB made big changes. It renamed whole phyla, so that names follow consistent rules. The phylum once called
Proteobacteria is now Pseudomonadota. Cyanobacteria became Cyanobacteriota. It also split large groups that DNA
showed were not one branch. That is why some game cards show genus names with letters, like *Nitrospira_D* or
*Methylobacter_C*. The letter marks one branch of an old genus that was split.

!!! fact "Did you know?"
    The archaea that oxidize ammonia used to have their own phylum, Thaumarchaeota. In GTDB they are now a class
    called Nitrososphaeria, inside the phylum Thermoproteota. Same microbes, new address.

## Why so many code names?

Under the traditional rules, a new bacterial species could only be formally named if scientists grew it in pure
culture. They also had to deposit living cells in collections. Most microbes refuse to grow in the lab, so most never
got names.

GTDB still needs to label every branch. So unnamed groups get placeholder codes. These usually come from the study
or genome where the group was first found. Here are some codes you will see in the game:

- [[mag:dastool-lorbin_084]] belongs to genus UBA955. It was 4.9% of the cells in Winnipeg's rivers.
- [[mag:sea-binette_422]] belongs to genus MAG-120531. It was the top microbe in the clean sea-ice tanks.
- [[mag:dastool-metabat_6681]] belongs to genus OLB9. It was the top microbe in the bloom lakes.
- [[mag:dastool-metabat_749]] has no genus at all. Its family is known only by the code JAACPR01.

These are not minor microbes. Several are among the most common on their slides. A code name tells you
something important: scientists know this group exists, but have barely studied it.

Since 2022, a new set of rules called SeqCode has been in use. It lets a high-quality genome sequence anchor a name. Someday many
of these codes may get real names. Who knows, maybe a Manitoba student will name one.

## When genes jump between branches

Trees assume genes pass from parent to offspring. Microbes break that rule. They can pick up genes from
unrelated cells, from viruses, or from loose DNA in the water. This is called [[term:horizontal gene transfer]].

You have already met examples. Relatives of [[mag:dastool-comebin_224]] carry bacterial copies of a protein from cells
with a nucleus. Relatives of [[mag:dastool-comebin_6265]] take up loose DNA using their pili. Antibiotic resistance
genes often spread this way, which is one reason doctors worry about them.

Because of gene swapping, GTDB builds its tree from genes that rarely jump. Those genes give the best picture of
the family tree, even if some other genes in a genome have travelled.

## What is a species, anyway?

For animals, a species is often defined as a group that can breed together. Bacteria and archaea do not breed. They
divide, and they sometimes swap genes with very distant relatives. So that definition does not work.

Instead, microbiologists compare whole genomes. Suppose two genomes match at about 95% of the letters in the parts they share.
Then they are usually counted as the same species. This measure is called
[[term:average nucleotide identity]].

The 95% line is a convenient rule, not a law of nature. Some groups blur across it. That is one reason defining a
species is so hard, especially for microbes.

!!! note "Two microbes, one name"
    The game has many genomes from the same genus: 24 named *Polaribacter* and 8 named *Yoonia*. Each is a different
    MAG, and many are different species. The game gives each its own nickname so you can tell them apart.

## The game's taxonomy map 🧩

Press 🧩 on any slide to switch to the taxonomy map. It sorts the slide's microbes into nested boxes by
phylum, then class, then family. The area of each box shows that group's share of all the cells.

The map names groups and microbes whether you have found them or not. A name appears once its box is big enough
on screen, so zoom in to read smaller groups. The Microbe Log is different: it hides the names of microbes you
have not found yet.

!!! try "Try it in the game"
    Open [[slide:group-a]] and press 🧩. Which phylum has the biggest box? Now open [[slide:sea-b]] and press 🧩
    again. Which phylum is biggest there? Find [[mag:sea-binette_202]]. Which phylum holds it?
    How big is its own box compared with the box for its whole group? Estimate what share of the map the largest
    phylum box covers. Compare your estimate with that phylum's percentage in the 📒 Microbe Log. A phylum box adds
    up many genomes, while a card describes just one.

## Data activity: phyla across slides

These shares were worked out from the game's slide data. They show the top phyla on four slides.

| Phylum | [[slide:group-a]] | [[slide:group-d]] | [[slide:sea-b]] | [[slide:sea-f]] |
|---|---|---|---|---|
| Pseudomonadota | 31% | 13% | 72% | 39% |
| Bacteroidota | 23% | 54% | 12% | 34% |
| Actinomycetota | 22% | 7% | 3% | 6% |
| Cyanobacteriota | 0% | 9% | 0% | 0% |
| Thermoplasmatota (archaea) | 0% | 0% | 0% | 6% |

1. Make a grouped bar graph of the table.
2. Bacteroidota are known as decomposers of big sugar chains. Which slide has the most? Does that fit what you know about that place?
3. Where are archaea most common? Suggest a reason, using what you learned about [[mag:sea-binette_228]] in Chapter 1.
4. A phylum is a very broad group. Give one reason why comparing phyla might hide important differences.

## Lab: build a key to the game's microbes

A dichotomous key identifies an organism through a series of two-choice questions. Field biologists use keys to
identify plants and animals.

1. Choose eight microbes from two different slides. Write down each one's shape, movement and three traits.
2. Find one question that splits the eight into two groups, such as "Does it have a flagellum?"
3. Keep splitting each group with a new two-choice question until each microbe stands alone.
4. Swap keys with a classmate and test them on a microbe they did not see.

Then compare your key with each microbe's real lineage on its card. Did your key group close relatives together?
Why might a key built on traits split up relatives, or join strangers?

!!! curriculum "Manitoba curriculum"
    **Grade 12 Biology (B12-4-02):** explain why it is difficult to determine a definition of species.
    **B12-4-03:** the dynamic nature of classification. **B12-4-04:** evidence used to classify organisms,
    including DNA analysis. **B12-4-05:** compare the characteristics of the domains Archaea, Bacteria and Eukarya.
    **Grade 9 (SCI.9.E.24):** evidence for early life, including molecular biological evidence.
    **SCI.9.E.25–28 (grouped in the crosswalk):** speciation and common ancestors.

## Careers

Taxonomists describe and name new species. Microbial taxonomists now spend as much time with genome data as with
microscopes. Museum and culture-collection curators keep living reference strains. Database scientists maintain
tools like GTDB, which thousands of researchers use every day.

## Check your understanding

1. List the seven main ranks from domain to species, using [[mag:dastool-semibin_040]] as your example.
2. How does a phylogenetic tree show that two microbes are closely related?
3. Explain how GTDB-Tk gives a name to a MAG that has never been grown.
4. Why do so many common lake microbes have only code names?
5. Why is the "can they breed together?" definition of species not useful for bacteria? What is used instead?
6. Explain how speciation could produce two separate lineages from one common ancestor. Where would that split
   appear on a phylogenetic tree?

## Learn more

- [Taxonomy (biology)](https://en.wikipedia.org/wiki/Taxonomy_%28biology%29)
- [Phylogenetic tree](https://en.wikipedia.org/wiki/Phylogenetic_tree)
- [Genome Taxonomy Database](https://en.wikipedia.org/wiki/Genome_Taxonomy_Database)
- [Species problem](https://en.wikipedia.org/wiki/Species_problem)
- [Average nucleotide identity](https://en.wikipedia.org/wiki/Average_nucleotide_identity)
- [Carl Linnaeus](https://en.wikipedia.org/wiki/Carl_Linnaeus)
- [Nitrososphaerota](https://en.wikipedia.org/wiki/Nitrososphaerota)
