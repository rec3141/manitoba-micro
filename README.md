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

Deep links (handy for teachers and testing): `#slide=demo-bloom&mag=1000&x=3000&y=3000`, `#meet=bdello` (fly to one and open its card), `#log=1`, `#tray=1`, `#bench=1` (logs render ms/frame), `#size=3` (cartoon-sized cells).

## Status and next steps

The three slides (Clear Lake, Green Bloom Pond, Muddy Shallows) are **illustrative demo mixes**. Their phylum weights loosely follow the GTDB screen of the freshwater co-assembly. Next:

1. **Real samples.** Generate `samples` entries from the per-sample MAG abundance tables of the freshwater `mag_analysis` runs: one slide per water sample, with `mix` keyed by MAG id.
2. **Genotype-driven phenotypes.** Derive `morph`, `flagella`, `move`, pigments and `traits` from MAG annotations: flagellar and chemotaxis genes, gliding machinery, rhodopsins, photosystems, gas vesicles, magnetosome genes, sporulation, genome size and CRISPR.
3. **Interactions.** Add an agent layer for the cells near the view: predators (Bdellovibrio), epibionts and parasites, phage infection, chemotaxis toward algae and detritus.
4. **More diversity:** protists, algae, rotifers and viruses from the eukaryotic and MGE bins.
5. **A chat proxy for classroom deployments**, so no key sits in a browser.
