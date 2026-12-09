---
title: Reading genomes from water
chapter: 7
curriculum: [SCI.9.E.21, SCI.9.E.19, S1-1-13, S1-1-16, S1-1-17, B12-2-02, B12-2-06, B12-2-07, B12-4-04]
---

# Reading genomes from water

Most of the microbes in this book have never been grown in a lab. No one has seen them under a microscope.
Yet we know their shapes, what they eat and how they move. How? Scientists read their DNA straight from the water.
This chapter follows the real steps used to find the game's microbes. It goes from a bottle of lake water to a game card.

## Why not just grow them?

For over a century, studying a microbe meant growing it in a dish. But when scientists compared cell counts under
the microscope with the colonies that grew, they found a huge gap. Most cells in water never grow on lab food.
Some need partners, some need vitamins made by others, and some grow too slowly to notice.

Reading DNA directly skips the dish. It finds the microbes that labs missed, like the tiny partner bacteria in
Chapter 1. It cannot tell you everything, though. A genome shows what a cell could do, not what it is doing right now.

## DNA, genes and genomes

DNA is a long chain built from four chemical letters, called bases: A, C, G and T. The two strands of the double
helix pair up, A with T and C with G. So DNA length is counted in base pairs.

A [[term:gene]] is a stretch of DNA that holds the recipe for one protein or other product. Proteins do most of the
work in a cell. They pump, cut, build and sense.

Before a cell divides, it copies its DNA. This is called replication. To build a protein, the cell first copies the
gene into a working message made of RNA. This step is transcription. A ribosome then reads the RNA three letters at a
time and links amino acids into a protein. This step is translation. Copying is very accurate, but not perfect.
A rare error, called a mutation, changes the DNA and can create a new trait that natural selection acts on.

A genome is all the DNA of one organism. Genome sizes vary hugely:

| Organism | Genome size (base pairs) | Genes (about) |
|---|---|---|
| [[mag:sea-binette_904]] | 6.4 × 10⁵ | 730 |
| [[mag:dastool-maxbin_001]] | 9.3 × 10⁵ | 1,100 |
| [[mag:dastool-vamb_534]] | 4.9 × 10⁶ | 4,800 |
| [[mag:dastool-comebin_2991]] | 7.5 × 10⁶ | 8,100 |
| a human | 3 × 10⁹ | 20,000 |

One genome detail shows up often on game cards: [[term:GC content]], the percentage of letters that are G or C.
It differs between groups. [[mag:dastool-maxbin_001]] has only 29% GC, while [[mag:sea-binette_250]] has 57%.
That difference turns out to be very useful, as you will see.

!!! fact "Did you know?"
    The Human Genome Project took 13 years and billions of dollars to read one human genome, finishing in 2003.
    Today a single machine can read the DNA of hundreds of microbes from a lake sample in a few days.

## Step 1: Sampling the water

The game's microbes come from more than 350 water and ice samples. They were collected across Manitoba and the Arctic:

- Lake Winnipeg's open water, deep water and beaches, plus lakes across Manitoba
- the Red and Assiniboine rivers in Winnipeg
- prairie lakes with cyanobacteria blooms
- the Churchill Marine Observatory on Hudson Bay, including outdoor sea-ice tanks
- the Hudson Bay coast near Churchill and Chesterfield Inlet
- sea ice and seawater from a 2025 research cruise in the High Arctic

Usually water is pushed through a filter with very fine holes. The microbes stay on the filter. The exact place and
name of each sample stay private. The game only shows site names and map points rounded to about a kilometre.

## Step 2: Extracting DNA

The filter is soaked in chemicals that break the cells open. The DNA is then separated from proteins, fats and
everything else. The result is a tiny tube of clear liquid holding DNA from every microbe in the sample, all mixed
together. Studying DNA from a whole community at once is called [[term:metagenomics]].

## Step 3: Sequencing

Sequencing means reading the order of the letters. The game's data came from
[[term:nanopore sequencing]].

A nanopore is a hole in a membrane, only a few billionths of a metre wide. An electric current flows through it.
A single strand of DNA is threaded through the hole, one letter at a time. Each group of letters blocks the current in
a slightly different way. A computer reads the changing current and turns it into letters.

Each stretch of DNA read in one go is called a [[term:read]]. Nanopore reads can be tens of thousands of letters long.
Long reads are like long jigsaw pieces. They make the puzzle much easier to put together.

## Step 4: Assembly

The reads from all the samples of one dataset were pooled and assembled together. [[term:assembly|Assembly]] means
finding overlaps between reads and joining them into longer pieces. Each joined piece is called a [[term:contig]].

The game's data used a program called Flye. The contigs can be hundreds of thousands of letters long. Sometimes a
whole genome comes out in one piece. The genome of [[mag:sea-binette_128]] assembled into one contig of
2,584,462 letters. Bacterial chromosomes are usually loops. Proving that this contig's two ends join into a loop
would need more evidence.

## Steps 5 and 6: Sorting contigs into genomes

The assembly is a big pile of contigs from hundreds of different microbes, all mixed up. The next job is to sort
them into separate genomes. This is called [[term:binning]].

Binning programs use two main clues:

1. **Composition.** Each genome has its own style, such as its GC content. Programs also count how often each
   four-letter word, such as AACG, appears. There are 256 such words. A word and its partner on the other strand
   are counted together, which leaves 136 groups. Contigs with the same style probably belong together.
2. **Coverage.** Scientists map every read back to the contigs and count how many reads land on each one, in each
   sample. Contigs from the same microbe rise and fall together across samples.

Each group of contigs is a bin. A good bin is a [[term:MAG]], a metagenome-assembled genome.

The team ran several binning programs. Each made its own set of bins. Then other programs, DAS Tool, Binette and
MAGScoT, picked the best version of each genome. You can see this history in each microbe's ID. The ID
`dastool-vamb_534` means DAS Tool chose bin 534 from a program called VAMB.

## Step 7: Checking quality

A MAG is an estimate, not a perfect genome. A program called CheckM2 gives each one two scores.

- [[term:completeness|Completeness]] estimates how much of the genome was recovered.
- [[term:contamination|Contamination]] estimates how much DNA came from other microbes by mistake.

CheckM2 is a machine-learning program. It was trained on thousands of genomes whose quality was already known.
It looks at the pattern of predicted genes in a new MAG and estimates both scores from what it learned. An older
method counts marker genes that almost every bacterium carries once. Missing markers mean an incomplete genome, and
doubled markers suggest two genomes mixed. That older idea is a good way to picture what CheckM2 is estimating.

| Microbe | Completeness | Contamination | Notes |
|---|---|---|---|
| [[mag:sea-binette_128]] | 100% | 0% | one single contig |
| [[mag:dastool-metabat_6681]] | 99.8% | 0.35% | excellent |
| [[mag:sea-binette_202]] | 99.9% | 5.7% | complete, a little mixed |
| [[mag:dastool-comebin_6265]] | 99.3% | 9.8% | complete, quite mixed |
| [[mag:dastool-lorbin_330]] | 51.5% | 4.6% | only about half |

Quality changes how you read a card. [[mag:dastool-lorbin_330]] has no light pump gene. Its relatives usually carry
one. With only half its genome, it may simply be missing. [[mag:dastool-comebin_6265]] carries a gene that resembles a
serious antibiotic resistance gene. With nearly 10% contamination, that gene needs checking before anyone draws strong
conclusions.

!!! think "Think about it"
    A MAG is 60% complete and has no flagellum genes. Another is 99% complete and has none either. For which one can
    you say "this microbe probably cannot swim"? Explain your reasoning.

## Step 8: Removing what doesn't belong

Some bins are not bacteria or archaea at all. Programs checked each bin. If half or more of its DNA looked like
virus DNA, it was dropped. Bins that were mostly from algae or protists were also set aside for now.

A few bins were removed by hand. One was *Cutibacterium acnes*, a common skin bacterium. It almost certainly came
from a human hand, not the lake. Careful scientists always watch for contamination like this.

## Steps 9 and 10: Naming and annotating

Each MAG was placed on the tree of life with a tool called GTDB-Tk. You will learn about that in Chapter 8.

Then came [[term:annotation]]: finding the genes and guessing what each does. A program called Bakta found the
genes. Other tools compared them with databases of known genes. Some found genes for movement, light pumps or
nitrogen fixation. Others looked for sugar-cutting enzymes, or for sets of genes that make special chemicals.

A big surprise is how many genes have no known job. For [[mag:sea-binette_228]], 1,177 of 1,371 predicted proteins
are unknown. That is not a failure. It is a map of what science has not yet explored.

## Steps 11 and 12: From samples to slides and cards

Samples with similar microbes were grouped using statistics. Each group became one slide. The freshwater data made
five slides and the marine data made seven.

Finally, each microbe got its game card. The shape came from its relatives. The movement and traits came from its
genes. The chat text came from a summary file built from all of the above.

![From a bottle of water to a game microbe: the twelve steps](figures/advanced-07-workflow.svg)

The computing ran on Grex, a supercomputer cluster at the University of Manitoba. Assembling hundreds of samples at
once needs far more memory than any laptop has.

!!! try "Try it in the game"
    Open five microbe cards on any slide and note each microbe's ID. If a card shows no genome ID, press 🎒 until
    the level reads Advanced. Which binning programs appear in the IDs?
    Which program found the most of your five? Then look at each card's genome facts. Which microbe would you trust
    most for a claim about missing genes, and why?

## Data activity: grading genomes

Scientists often call a MAG high quality if it is over 90% complete with under 5% contamination. Medium quality
means at least 50% complete with under 10% contamination.

1. Classify each of the five MAGs in the quality table above as high or medium quality.
2. [[mag:sea-binette_202]] is 99.9% complete but not "high quality". Why?
3. Suggest why a microbe that is rare in the water is more likely to have an incomplete MAG.
4. Write one sentence a game card could use to warn players about a 51% complete genome.

!!! curriculum "Manitoba curriculum"
    **Grade 9 (SCI.9.E.21):** structure, function and location of genetic material, including DNA, genes and
    genome. **SCI.9.E.19:** naturally occurring and induced mutations. **Legacy Senior 1 (S1-1-13):** relationships among DNA, chromosomes, genes and the expression of traits.
    **S1-1-16:** Canadian and international genetics research, such as the Human Genome Project.
    **S1-1-17:** biotechnology, including DNA fingerprinting.
    **Grade 12 Biology (B12-2-02 to B12-2-06):** DNA structure and replication, DNA compared with RNA, and the steps
    of protein synthesis. **B12-2-07:** gene mutations. **B12-4-04:** evidence used to classify organisms, including DNA analysis.

## Careers

Bioinformaticians write and run the programs that turn reads into genomes. Lab technicians extract DNA and run
sequencers. Data scientists design the statistics behind the slides. Many of these jobs need both biology and
computer coding. Manitoba has sequencing labs at universities and at the National Microbiology Laboratory in Winnipeg.

## Check your understanding

1. Explain the difference between a read, a contig and a MAG.
2. Why do long reads make assembly easier?
3. Describe the two main clues used to sort contigs into separate genomes.
4. What do completeness and contamination measure? Why does each matter when reading a game card?
5. Why might a bin of skin-bacterium DNA turn up in a lake sample? How did the team deal with it?
6. Many genes in the game's MAGs have no known job. Is that a weakness of the method or an opportunity? Explain.

## Learn more

- [DNA](https://en.wikipedia.org/wiki/DNA)
- [Genome](https://en.wikipedia.org/wiki/Genome)
- [Protein biosynthesis](https://en.wikipedia.org/wiki/Protein_biosynthesis)
- [Metagenomics](https://en.wikipedia.org/wiki/Metagenomics)
- [Nanopore sequencing](https://en.wikipedia.org/wiki/Nanopore_sequencing)
- [Sequence assembly](https://en.wikipedia.org/wiki/Sequence_assembly)
- [Binning (metagenomics)](https://en.wikipedia.org/wiki/Binning_%28metagenomics%29)
- [Bioinformatics](https://en.wikipedia.org/wiki/Bioinformatics)
