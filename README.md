# Manitoba Micro

A science-outreach microscope game for K–12, built from real microbes in Manitoba's lakes, rivers, Hudson Bay and the Arctic. Pick a wet-mount slide made from real water samples, then zoom from the whole glass slide down to individual microbes. Tap a microbe to meet it, read its story and chat with it.

**Play: https://cryomics.org/manitoba-micro/**
**Textbook: https://cryomics.org/manitoba-micro/textbook/**

A mirror runs on GitHub Pages (https://rec3141.github.io/manitoba-micro/), and `index.html` also opens straight from disk: there is no build step and no runtime dependencies. The site can be installed as an app (📲 in the ? dialog, or Add to Home Screen) and then works offline, apart from chat and map tiles.

## In the game

- **One slide = 1 mL of water at 10⁶ cells/mL.** About a million cells are placed at load (about 70 ms) from a fixed seed, so a slide always looks the same. They sit in one focal plane under a 6 × 6 mm coverslip, at true size, about 6 µm apart.
- **Smooth zoom** from the whole 75 × 25 mm slide to past ×1000 and into a "magic" zone (about ×50 000). The readout uses ×1000 = a 180 µm field of view, and the scale bar always shows a real distance.
- **Level of detail:** zoomed out, cells are coloured specks written straight into pixels; zooming in fades them into cartoon cells, then flagella, then faces that blink and look where they swim. Pigmented microbes are drawn in their pigment's colour.
- **Motion** is a closed-form function of time per cell, so only cells on screen cost anything. Polar flagellates run, reverse and flick; peritrichous cells run and tumble; others glide, drift, corkscrew, follow magnetic north or ride on a host. Turns are slowed below real life so the view isn't dizzying. ⏸ or the space bar pauses.
- **Slide label map:** the frosted end of each slide is a real map (OpenStreetMap tiles) of where its water came from. Zooming into it works like a map, and the scale bar then reads in map distance too.
- **📏 Compare sizes:** drag a dime, a ladybug, a grain of rice, a snowflake, sand, salt, a tardigrade, a hair, a diatom, pollen, a red blood cell, a bacterium or a virus onto the slide or anywhere around it. Each lands at true size, with texture detail at every zoom, and the view flies in on it. Drop as many as you like; ✕ on a label removes one.
- **📒 Microbe Log:** a collection book per slide, with rarity stars from each microbe's share of cells. 🔍 flies to one. Progress is saved in `localStorage`.
- **🧩 Sort by family tree** cycles three views: the mixed-up drop; a taxonomy map with boxes sized by abundance; and (from Intermediate up) a circular **tree of life** from each microbe's GTDB lineage. In the tree, each microbe's tip is a wedge of its own cells, and the rest of its cells sit along the branches from the root to its tip. Each branch is therefore a mixture of every microbe beyond it, and the trunk is the whole drop. At the Professional level, a fourth press shows the same thing on the **GTDB tree**: real branch lengths from GTDB-Tk's placement of the genomes (`tools/build_gtdb_tree.py` merges the freshwater and marine runs into one tree of the game's microbes, `js/phylo-gtdb.js`).
- **Mixture slides:** All Waters, All Fresh Waters and All Salt Waters mix the real slides in equal parts and keep every microbe from them: All Waters holds all 939 kinds in the game, so every microbe can be collected in one place.
- **🎒 Level** (Kindergarten–Grade 4, Grades 5–8, 9–12, university) changes how much detail cards and chats give.
- **Chat with a microbe:** each microbe answers in character from its own genome dossier, at the chosen level, with sources when it searches the web. Every reply ends with three tap-to-ask follow-up questions written by the model. Chat goes through the shared relay (below), or straight to OpenRouter with a key pasted in ⚙️ Settings, kept only in that browser.

Deep links (handy for teachers and testing): `#slide=group-c&mag=1000&x=3000&y=3000`, `#meet=dastool-vamb_534` (fly to a microbe and open its card), `#band=k4|g58|g912|pro`, `#log=1`, `#tray=1`, `#layout=tree|phylo|gtdb`, `#slide=mix-all|mix-fresh|mix-salt`, `#size=3` (cells drawn 3× life size), `#bench=1` (logs ms per frame).

## Textbook

`textbook/` is an aquatic microbiology textbook written four times, one per level, linked to Manitoba science curriculum outcomes and to microbes in the game, with typeset PDFs. Basic and Intermediate include colouring pages. Professional cites primary literature; the other levels link to Wikipedia and Simple English Wikipedia.

- Sources are Markdown in `textbook/src/<level>/`, with figures in `textbook/src/figures/` and colouring pages in `textbook/src/coloring/`.
- `python3 tools/build_textbook.py` builds the HTML and PDFs (`--no-pdf` for HTML only). `tools/check_textbook.py` checks reading level and vocabulary.
- Written by Claude Opus 5.5, reviewed by GPT-6.2 Astra and Gemini 4 Neon, supervised by Dr. R. Eric Collins (Department of Environment and Geography, University of Manitoba).

## Files

| file | role |
|---|---|
| `index.html`, `style.css` | the game page |
| `js/data-real.js` | slides (sample groups → relative abundance) and their microbes, generated by `tools/build_slides.py` |
| `js/mags/` | one file per microbe: card text, chat dossier and starter questions, generated by `tools/build_mag_js.py` |
| `js/world.js` | builds the million-cell slide, census, rarity, and the motion function `World.pos` |
| `js/draw.js` | cartoon renderer shared by the field, log icons and portrait |
| `js/field.js` | camera, zoom, dot and cartoon rendering, the slide and its label map, picking, pointer and touch input |
| `js/sizes.js` | the 📏 familiar objects: shapes, textures, labels |
| `js/phylo-gtdb.js` | one GTDB tree of every microbe in the game, generated by `tools/build_gtdb_tree.py` |
| `js/basemap.js` | Natural Earth outline under the map tiles, generated by `tools/make_basemap.py` |
| `js/ui.js` | slide tray, Microbe Log, info card, chat, settings, size tray, deep links |
| `manifest.webmanifest`, `sw.js`, `icons/` | installable app and offline cache |
| `relay/chat.php` | shared chat relay (runs on cryomics.org) |
| `textbook/` | the textbook: built HTML, PDFs, fonts, figures and sources |

## Where the slides come from

Slides come from nanopore metagenome co-assemblies of freshwater and marine samples, binned into metagenome-assembled genomes (MAGs) with the danaSeq `mag_analysis` pipeline.

1. `tools/mag_sample_depths.py` (run on the cluster) writes each representative MAG's mean depth per sample, weighted by contig length, with GTDB taxonomy and CheckM2 quality.
2. **Relative cell abundance** of a MAG in a sample is its depth divided by the summed depth of all MAGs in that sample, assuming one genome per cell. Unbinned DNA is ignored.
3. Samples with too little binned depth, and soil samples, are dropped. `tools/cluster_samples.py` groups the rest by Ward linkage on Hellinger abundance; each group becomes one slide.
4. `tools/build_slides.py` averages each group, keeps the most abundant MAGs that together make up 95% of cells, and writes `js/data-real.js`. Slide names are in `tools/slide_names_*.json`.
5. **Looks and behaviour** come from each genome: shape and motility from lineage and from flagellar, chemotaxis and gliding genes; gas vesicles, rhodopsins, photosystems and magnetosomes from the annotations; colour from pigments named in the cards (`tools/pigments.py`).
6. **Cards and chat dossiers** (`tools/chat/*.json`) are written per microbe and level from the genome annotations (`tools/make_dossiers.py`) and checked with `tools/check_chat.py`. Rerun `build_slides.py` and then `build_mag_js.py` after editing them.

Raw tables live in `tools/data/`, which is git-ignored: they are unpublished data.

## Shared chat relay

Students can chat without their own key. `relay/chat.php` runs at https://cryomics.org/manitoba-micro/chat.php and adds a server-side OpenRouter key, kept in `~/.config/manitoba-micro/openrouter.key` on the server and never in this repo. It:

- allows only a few inexpensive models (`anthropic/claude-haiku-5.5` by default) and caps reply length;
- answers only the game's own pages;
- rate-limits each visitor IP (400 per hour, 1,500 per day; a whole classroom often shares one school address) and the whole site (4,000 per day), using salted IP hashes;
- stores no chats.

A key pasted in ⚙️ Settings goes straight to OpenRouter instead.

## Deploying

`tools/deploy-cryomics.sh` copies the game, textbook and app files to https://cryomics.org/manitoba-micro/ and installs the relay; textbook sources and reviews are not deployed. Pushing `main` updates the GitHub Pages mirror.
