# Manitoba Micro

A science-outreach microscope game for K–12. Pick a wet-mount slide made from a water sample, then zoom from the whole glass slide down to individual microbes. Tap a microbe to meet it, read its story, and chat with it.

**Play:** https://rec3141.github.io/manitoba-micro/ (or open `index.html` in any browser; there is no build step and no dependencies).

## How it works

- **One slide = 1 mL of water at 10⁶ cells/mL**, so every slide holds about a million cells. They are all placed once at load (about 70 ms) from a fixed seed, so the same slide always looks the same. The mount is a single focal plane under a small 6 × 6 mm coverslip, so the true-size cells sit about 6 µm apart and every field of view is busy.
- **Smooth zoom** runs from the whole 75 × 25 mm slide (×4) to past ×1000 into a "magic" zone (to about ×20 000). The readout uses ×1000 = a 180 µm field of view.
- **Level of detail:** when zoomed out, the cells are coloured specks written straight into pixels. Zooming in fades them into cartoon cells with outlines and gloss, then flagella, then anime faces that blink and look where they swim.
- **True size:** cells are drawn at their real size by default. `#size=3` draws them bigger than life (`World.CARTOON`); max zoom and the detail thresholds scale with it.
- **Pause** (⏸ or the space bar) freezes the microbes; you can still pan, zoom and tap.
- **Motion** is a closed-form function of time per cell, so only cells on screen cost anything. Swimming follows the flagella. **Polar flagellates run, reverse and flick**: they swim out from home, stop, back up along the same line while still facing outward, then the flagellum flicks and the cell turns about 95° (roughly 50–120°) to a new run. **Peritrichous cells run and tumble**: straight runs between waypoints around home, then a wobbly turn while their flagella splay apart. Speeds are 20–40 µm/s (Bdellovibrio about 75 µm/s). Tumbles (0.8 s) and flicks (0.7 s) are slowed well below real life (about 0.1 s) so the view isn't dizzying. Other modes: gliding, drifting, corkscrewing, north-seeking (magnetotactic) and riding on a host (Patescibacteria).
- **Microbe Log:** a collection book for each slide. Unfound microbes are silhouettes. Rarity stars come from each microbe's share of cells, and the rarest have only a few dozen cells in the whole million. 🔍 flies you to one. Progress is saved in `localStorage`.
- **Chat with a microbe** calls OpenRouter straight from the browser (`anthropic/claude-haiku-5.5` by default). A grown-up pastes a key in ⚙️, and it is stored only in that browser. The system prompt holds the microbe's facts, traits, cell counts and neighbours, and keeps replies short, accurate and kid-safe. With no key, the microbe answers with a fact instead.

## Files

| file | role |
|---|---|
| `js/data.js` | catalogue of microbes (look, motion, traits, facts) and the slides (sample → relative abundance) |
| `js/world.js` | builds the million-cell slide, census, rarity, and the motion function `World.pos` |
| `js/draw.js` | cartoon renderer shared by the field, log icons and portrait |
| `js/field.js` | camera, smooth zoom, dot/cartoon rendering, picking, pointer and touch input |
| `js/ui.js` | slide tray, Microbe Log, info card, chat, settings, deep links |

Deep links (handy for teachers and testing): `#slide=group-c&mag=1000&x=3000&y=3000`, `#meet=dastool-vamb_534` (fly to one and open its card), `#log=1`, `#tray=1`, `#bench=1` (logs render ms/frame), `#size=3` (cartoon-sized cells).

## Real slides

The **REAL** slides come from the freshwater nanopore co-assembly (`grex:~/scratch/project_nanopore/mag_freshwater`, danaSeq `mag_analysis`; also browsable on microscape.app). They are listed first in the slide tray.

1. `tools/run-mag-depths-grex.sh` runs `tools/mag_sample_depths.py` on Grex. It writes per-sample mean depth for the 490 dereplicated representative MAGs, weighted by contig length, plus GTDB taxonomy and CheckM2 quality. These depths agree with microscape's coverage (r = 0.98).
2. **Relative cell abundance** of a MAG in a sample is its depth divided by the summed depth of all MAGs in that sample, assuming one genome per cell. Unbinned DNA is ignored.
3. **Samples kept:** soil samples, and samples whose MAGs total less than 5× depth, are dropped, leaving 137 of 232.
4. **Clustering:** `tools/cluster_samples.py` groups the kept samples by Ward linkage on Hellinger (square-root) abundance. Five groups give 46, 41, 25, 16 and 9 samples. Silhouette is about 0.18, so the communities form a continuum and each slide shows a typical mix.
5. **Slides:** `tools/build_slides.py 5 "$(cat tools/slide_names.json)"` averages each group's profile and keeps the most abundant MAGs that together make up 95% of cells (49–136 MAGs per slide). It renormalises them and writes `js/data-real.js`.
6. **Looks:** each MAG's look and movement come from its GTDB lineage. If its genus matches a hand-written catalogue microbe it reuses that one, if the genus has a specific fix (for example *Planktothrix* threads) it uses that, and otherwise it uses a per-phylum template. These are placeholders until the phenotypes come from the genomes themselves.

Raw tables live in `tools/data/`, which is git-ignored: they are unpublished data. Slide names are provisional and stored in `tools/slide_names.json`.

## Status and next steps

The old hand-made demo slides are gone; every slide is real. Next:

1. Per-sample slides, and real site names and seasons once sample metadata is attached.
2. **Genotype-driven phenotypes.** Derive `morph`, `flagella`, `move`, pigments and `traits` from MAG annotations: flagellar and chemotaxis genes, gliding machinery, rhodopsins, photosystems, gas vesicles, magnetosome genes, sporulation, genome size and CRISPR.
3. **Interactions.** Add an agent layer for the cells near the view: predators (Bdellovibrio), epibionts and parasites, phage infection, chemotaxis toward algae and detritus.
4. **More diversity:** protists, algae, rotifers and viruses from the eukaryotic and MGE bins.
5. **A chat proxy for classroom deployments**, so no key sits in a browser.

## Shared chat relay

Students can chat without their own key: `relay/chat.php` runs on DreamHost at
https://cryomics.org/manitoba-micro/chat.php and adds a server-side OpenRouter key (kept in
`~/.config/manitoba-micro/openrouter.key` on the server, never in this repo). It allows only the $ models,
caps reply length, and rate-limits each visitor (40 per hour, 150 per day, 4,000 per day overall) using salted
IP hashes; chats are not stored. A key pasted in ⚙️ Settings bypasses the relay. Deploy with `tools/deploy-cryomics.sh`.
