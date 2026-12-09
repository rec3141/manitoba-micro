---
title: Reading microbe DNA
chapter: 7
curriculum: [SCI.6.E.12, SCI.7.D.1, SCI.7.D.3, SCI.8.E.18, 6-1-05]
---

# Reading microbe DNA

Many microbes in this game have never been grown in a lab. No one has studied them up close.
So how do we know they are there? We read their DNA.
This chapter follows the path from a bucket of water to your screen.

## DNA, genes and genomes

[[term:DNA]] is the instruction book inside every cell. It is written with just four chemical "letters": A, C, G and T.
A [[term:gene]] is one recipe in that book. Most genes tell the cell how to build one protein.
[[term:protein|Proteins]] do the work. They build flagella, catch light and cut up food.
A [[term:genome]] is the whole book. It is all of a living thing's DNA, with every gene.

Bacterial genomes are usually one or two million to several million letters long.
Scientists found about 930,000 letters of [[mag:dastool-maxbin_001]]'s genome, and a few pieces are still missing.
Its whole genome is probably only about one million letters long. That is tiny for a free-living bacterium.
When a cell divides, it copies its genome. Each new cell gets the full book.

## Step 1: Collect the water

Scientists collected water from many places in Manitoba and the Arctic.
They sampled Lake Winnipeg, smaller lakes, Winnipeg's rivers and Hudson Bay.
They also sampled sea-ice tanks at Churchill and sea ice in the High Arctic.
For fresh water alone, they read DNA from 232 samples.

## Step 2: Get the DNA out

The microbes in a water sample are usually caught on a very fine filter.
Then the cells are broken open, and the DNA is washed clean.
At this point the DNA from thousands of kinds of microbes is all mixed together.

## Step 3: Read the letters

The DNA was read on an Oxford Nanopore sequencer.
This machine pulls a strand of DNA through a tiny hole.
As the letters pass through, they change an electric signal. A computer turns the signal back into letters.
It gives millions of long stretches of letters, called reads. Long reads make the next step easier.

## Step 4: Put the puzzle together

Imagine shredding thousands of different books, mixing the scraps, and trying to rebuild each one.
That is what a computer does next. It finds reads that overlap and joins them into longer pieces.
This is called assembly.

## Step 5: Sort the pieces into genomes

Next, the pieces have to be sorted by which microbe they came from. Each microbe gets its own pile, or "bin."
Pieces from the same microbe go up and down together from sample to sample.
They also share a similar mix of letters. The computer uses these clues to sort them.
Each sorted pile is a genome built from mixed DNA, called a [[term:MAG]].
The freshwater data gave 490 different MAGs. The most common ones became microbes in the game.

![From a bucket of water to a microbe in the game](figures/intermediate-07-pipeline.svg)

## Step 6: Check the quality

A MAG is like a rebuilt book. It may have missing pages, or a few pages from another book.
Scientists use a program that compares a MAG's genes with patterns.
The patterns come from genomes whose quality is already known.

- **[[term:completeness|Completeness]]** is how much of the genome was found.
- **[[term:contamination|Contamination]]** is how much seems to come from a different microbe.

[[mag:dastool-semibin_040]]'s genome is about 92% complete and less than 1% contaminated. That is very good.
[[mag:dastool-lorbin_153]]'s genome is only about 72% complete. Some of its genes are simply missing from the data.
[[mag:sea-binette_361]]'s genome came out as one long piece of DNA, and it looks complete.
To be sure it is a closed circle, scientists would need more evidence.

## Step 7: Guess what the genes do

Next, every gene is compared with genes that scientists already understand.
Say a gene looks like a known flagellum gene. Then the microbe can probably build a flagellum.
But many genes match nothing at all.
[[mag:dastool-metabat_8400_sub]] has 3,970 genes, and 3,479 of them have no known job!
Every one of those is a mystery waiting for a scientist to solve.

!!! curriculum "Manitoba curriculum"
    **Grade 6, SCI.6.E.12:** genetic information passes from one generation to the next.
    **6-1-05:** a classification system changes as new evidence comes to light.
    **Grade 7, SCI.7.D.1:** collect data systematically to detect errors and reduce bias.
    **SCI.7.D.3:** models are metaphorical representations of things in nature.
    **Grade 8, SCI.8.E.18:** cell theory, including that all cells come from cells that already exist.
    *DNA, genes and genomes are taught in detail in Grade 9. This chapter is a preview.*

## Step 8: Build the game

To count each microbe, the computer measured how much of its DNA each sample had.
More DNA usually means more cells. Samples with similar microbes were grouped, and each group became one slide.
Each microbe's shape and movement come from its family and its genes.
For example, a microbe with flagellum genes is drawn as a swimmer.
Viruses and cells with a nucleus were left off the slides for now.

The words on each card were written from the genome facts.
When you chat, a computer model plays the microbe, using its fact sheet.
The microbe is not really talking. The chat is a model, like a costume made of real facts.

!!! try "Try it in the game"
    1. Tap [[mag:dastool-metabat_8400_sub]] on [[slide:group-b]]. What does its card say about unknown genes?
    2. Find three microbes whose cards mention genome size or how complete the genome is. Which is the most complete?
    3. Pick a swimmer and a drifter. What gene evidence does each card give for how it moves?
    4. In 💬 Chat, ask a microbe: "How do you know that?" Does its answer mention genes?

!!! think "Think about it"
    A MAG is 70% complete, and scientists find no flagellum genes. Can they be sure the microbe cannot swim? Why or why not?

!!! fact "Did you know?"
    Some DNA readers are small enough to plug into a laptop computer. They can read DNA at a field camp or on a ship.

## Activity: the torn-book puzzle

Print three short paragraphs on coloured paper. Then print them again on white paper.
Cut the white copies into overlapping strips and mix them. In groups, rebuild the paragraphs using the overlaps.
Then add a few strips from a fourth paragraph. Can you spot the "contamination"?
How is this like building MAGs from mixed DNA?

## Check your understanding

1. What is the difference between DNA, a gene and a genome?
2. List the steps from water sample to MAG.
3. What do completeness and contamination tell scientists?
4. Why do so many genes have "no known job"?
5. How does the game decide whether to draw a microbe as a swimmer?

## Learn more

- [DNA](https://simple.wikipedia.org/wiki/DNA)
- [Gene](https://simple.wikipedia.org/wiki/Gene)
- [Genome](https://simple.wikipedia.org/wiki/Genome)
- [Sequence analysis](https://simple.wikipedia.org/wiki/Sequence_analysis)
- [Nanopore sequencing](https://en.wikipedia.org/wiki/Nanopore_sequencing) (Wikipedia)
- [Metagenomics](https://en.wikipedia.org/wiki/Metagenomics) (Wikipedia)
