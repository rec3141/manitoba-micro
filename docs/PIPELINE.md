# Manitoba Micro data pipeline: from MAGs to slides and chatty microbes

This is the runbook for turning a danaSeq `mag_analysis` run into game slides: clusters of water samples, microbes
drawn from their genomes, a map of sites, and a chat dossier for every microbe. Follow it top to bottom when new
data arrives, either a new dataset (like `marine` after `freshwater`) or a re-run of an existing one.

Everything is driven by **`tools/datasets.json`**, one entry per dataset. Adding data = add or edit an entry, then run
the steps below with `--dataset <name>`.

## What stays private

The repo is public. Raw inputs (per-sample depths, flowcell and barcode IDs, sample names, exact coordinates) live
only in `tools/data/<dataset>/`, which is git-ignored. What ships in `js/` is aggregated: slide-level mean profiles,
site names, and coordinates rounded to 0.01°. Never commit `tools/data/`, and never put an API key anywhere in the repo.

## 0. Prerequisites

| what | where |
|---|---|
| danaSeq `mag_analysis` output (binning/derep, mapping/depths.txt, annotation/bakta, metabolism/…) | Grex: `~/scratch/project_nanopore/mag_<dataset>` |
| sample → project/habitat table | Grex: `~/scratch/project_nanopore/group_<dataset>.tsv` |
| per-run site metadata (lat/lon, site, date) | concentration: `/data/scratch/metadata/<dataset>_nanopore_latlon.tsv` (built by `merge_fw_meta.py`, see its README) |
| microscape KEGG module heatmap | arbutus: `/data/web/microscape.app/<slug>/data/kegg_heatmap.json.gz` |
| Grex access | through concentration (2FA ControlMaster). Every ssh uses `-o BatchMode=yes`; if `ssh -O check` fails, ask the owner to log in. Never retry in a loop. |

Python on Grex is the system python3.6 (stdlib only). Locally you need python3 with numpy, scipy and scikit-learn.
No conda or pip installs on Grex.

## 1. Register the dataset

Add an entry to `tools/datasets.json`:

```json
"marine": {
  "grex_dir": "mag_marine",
  "group_tsv": "group_marine.tsv",
  "latlon": "marine_nanopore_latlon.tsv",
  "microscape_slug": "marine-coassembly-flye",
  "id_prefix": "sea-",
  "slide_prefix": "sea",
  "k": 6,
  "exclude_habitats": ["soil"]
}
```

- `id_prefix` is prepended to MAG ids so they can't collide with other datasets (every dataset has a `dastool-comebin_004`).
  Freshwater keeps an empty prefix so existing deep links keep working.
- `slide_prefix` makes slide ids (`sea-a`, `sea-b`, …); freshwater uses `group`.
- `k` is the number of sample clusters; pick it in step 4.

## 2. Extract per-MAG tables on Grex

The four extractors in `tools/` (`mag_sample_depths.py`, `mag_ko_traits.py`, `mag_bakta_traits.py`,
`mag_dossier_extra.py`) read only the `mag_analysis` directory. Copy them to `~/scratch/project_nanopore/manitoba_micro/`
(compare with `cmp` first) and submit the one job:

```bash
ssh -o BatchMode=yes concentration 'ssh -o BatchMode=yes grex "cd ~/scratch/project_nanopore/manitoba_micro && /opt/slurm/bin/sbatch run-dataset-grex.sh <dataset>"'
```

**If the MAGs are dereplicated representatives (Binette / MAGScoT / DAS Tool winners)**, danaSeq's metabolism stage
has per-MAG tables only for the original binner bins, so most representatives would lack KEGG-Decoder scores and module
completeness. Run the metabolism scripts on the representatives first, then the extraction job (it picks up
`out_<dataset>/reps/per_mag` automatically):

```bash
ssh -o BatchMode=yes concentration 'ssh -o BatchMode=yes grex "cd ~/scratch/project_nanopore/manitoba_micro && /opt/slurm/bin/sbatch run-reps-metabolism-grex.sh <dataset>"'
# when it has finished:
ssh -o BatchMode=yes concentration 'ssh -o BatchMode=yes grex "cd ~/scratch/project_nanopore/manitoba_micro && /opt/slurm/bin/sbatch run-dataset-grex.sh <dataset>"'
```

It reruns danaSeq's `map_annotations_to_bins.py`, `kegg_module_completeness.py`, `prepare_keggdecoder_input.py` and
KEGG-Decoder inside the danaSeq container. Apptainer needs `/opt/singularity-ce-4.4.1/bin` on `PATH`, and the binds must
use real paths (`/home/rec3141/GENICE` is a symlink). For the marine data this raised KEGG-Decoder coverage from 106 to
800 of 821 MAGs.

It writes `manitoba_micro/out_<dataset>/`:

| file | contents |
|---|---|
| `mag_depths.tsv` | representative MAG × sample length-weighted mean depth |
| `mag_info.tsv` | GTDB classification, CheckM2 completeness/contamination, size, GC |
| `mag_traits.tsv` | KofamScan marker-gene counts (flagellum, chemotaxis, pili, photosystems, nif, amo/pmo, …) |
| `mag_bakta_traits.tsv` | Bakta product/Pfam marker counts (gas vesicles, rhodopsins, reaction centres, …) |
| `mag_dossier_extra.json.gz` | KEGG-Decoder, antiSMASH, dbCAN CAZymes, ecosystem services, gene symbols, notable products |
| `kegg_decoder_dastool.tsv` | KEGG-Decoder rows for the DAS Tool MAGs (names use `-` not `_`; `fetch_dataset.py` maps them) |

Wait for it with one watcher, not a polling loop:
`timeout 4h ssh -o BatchMode=yes concentration 'ssh -o BatchMode=yes grex "/opt/slurm/bin/sacct -j <id> -X -n -o State"'`.

## 3. Fetch everything locally

```bash
python3 tools/fetch_dataset.py <dataset>
```

This copies the Grex outputs, the `group_<dataset>.tsv`, the site metadata from concentration and the microscape
`kegg_heatmap.json` from arbutus into `tools/data/<dataset>/`, and merges the KEGG-Decoder rows into the dossier extras.

## 4. Cluster samples into slides

```bash
python3 tools/cluster_samples.py --dataset <dataset>          # summary for k = 2..10
python3 tools/cluster_samples.py --dataset <dataset> 6        # writes tools/data/<dataset>/clusters.tsv
```

Samples are clustered on Hellinger-transformed relative abundance (Ward linkage). Samples with summed depth < 5 and
excluded habitats are dropped; clusters with < 5 samples don't become slides. Choose `k` where clusters are balanced
and make geographic sense (check the sites per cluster that the summary prints), then record it in `datasets.json`.

## 5. Name the slides

Write `tools/slide_names_<dataset>.json`, keyed by cluster letter: `{"A": {"name": "...", "where": "N samples from ...", "blurb": "one kid-friendly sentence"}}`.
Use the per-cluster site and taxon summary printed by `build_slides.py --dataset <dataset> --dry-run`. Names should
be places a student recognises; don't publish sample IDs.

## 6. Build the slides

```bash
python3 tools/build_slides.py
```

Builds **all** datasets in `datasets.json` in one run, because nicknames are deduplicated across the whole game
(the most abundant microbe keeps a name, others are renamed; renames go to `tools/nick_renames.json`).
For each slide it keeps the cluster-mean profile cut to the top 95 % of abundance, then for each microbe:
morphology from lineage (`GENUS`, `FAMILY_MORPH`, …), phenotype from genes (`genotype()`: lineage-gated rules for
rhodopsins, nitrogenase, amo/pmo, Dsr, gas vesicles, flagella, pili, …), map sites from the metadata.
Output: `js/data-real.js` (`window.MM_REAL = {taxa, samples}`) plus local `tools/data/<dataset>/slides.tsv` and
`slide_members.tsv`. Check new lineages: if a common genus looks wrong (shape, motility), add a `GENUS`/`FAMILY_MORPH` rule.

### What is left off the slides

`build_slides.py` drops three kinds of bin before it draws a slide (sample clustering is unchanged; each slide's
profile is renormalised without them):

- **Viral bins:** half or more of the bin's DNA on contigs geNomad calls viral (`mge/genomad/virus_summary.tsv`).
  Run `tools/viral_frac.py <mag_dir> <bin dirs...>` on Grex and save the output as `tools/data/<dataset>/mag_viral.tsv`.
  CheckM2 can score phage and giant-virus bins as 50–70% complete, so they pass dereplication (79 marine Binette bins).
- **Eukaryote bins:** half or more of the bin's DNA on contigs Tiara calls eukaryotic (`eukaryotic/tiara/tiara_output.tsv`).
  Run `tools/euk_frac.py` the same way and save `tools/data/<dataset>/mag_euk.tsv`. Tiara also calls giant-virus contigs
  eukaryotic, so the viral screen runs first.
- **Hand-picked contaminants:** `tools/exclude_mags.json`, one line per MAG with the reason (e.g. *Cutibacterium acnes*).

**Future:** include high-quality eukaryote bins (algae, protists) as their own creatures, rather than excluding them.
That needs a eukaryote-aware quality score (BUSCO, compleasm or EukCC; none is in the danaSeq container yet), eukaryote
cartoons, and a brief for their chat text. The marine data has a few candidates (e.g. a 33 Mb bin, `dastool-comebin_4527`).

## 7. Dossiers and chat text (Opus agents)

```bash
python3 tools/make_dossiers.py                   # tools/data/dossiers/<id>.json for every on-slide microbe
python3 tools/chat_batches.py --missing 40       # tools/data/chat_batch_N.json, 40 microbes each, only ones without chat text
```

Then send one Opus agent per batch (they run in parallel, ~40 microbes each):

> You are writing chat dossiers for microbes in an educational game. Working directory: /data/project_reid/manitoba-micro.
> Read tools/chat_brief.md first and follow it exactly. Your MAG list is the JSON array in tools/data/chat_batch_N.json.
> For each MAG: read tools/data/dossiers/<mag>.json, write tools/chat/<mag>.json, run
> `python3 tools/check_chat.py --vocab tools/chat/<mag>.json` and fix any problems. Skip MAGs whose output already exists and
> passes. Do not modify any other files, and do not run git. Final message: number written/passing, and any MAGs where
> the evidence was confusing (one line each), under 150 words.

`tools/chat_brief.md` is the contract: persona, three levels (Basic K–4, Intermediate 5–8, Advanced 9–12) with hello,
chips and facts, starter questions, an 11-part knowledge base with every sentence tagged (genome), (relatives) or
(guess), and teaching skills. `check_chat.py` enforces lengths, the jargon and banned-phrase lists, and the level's
vocabulary limits (`docs/vocab/`). When all pass:

```bash
python3 tools/check_chat.py --vocab tools/chat/*.json
python3 tools/build_slides.py      # again: card text now comes from the chat files
python3 tools/build_mag_js.py      # js/mags/<id>.js, lazy-loaded by the card and chat
```

## 8. Check, deploy, commit

1. `node -e "new Function(require('fs').readFileSync('js/ui.js','utf8'))"` and open the game locally
   (`python3 -m http.server`), visit each new slide, open a few cards at each level, and the 🗺️ map.
2. Optional: `OPENROUTER_KEY=… python3 tools/fuzz_chat.py` to test chat replies (costs ≈ $0.10 per model).
3. `tools/deploy-cryomics.sh` (game + chat relay to cryomics.org; the relay key stays in `~/.config/manitoba-micro/` on DreamHost).
4. Commit and push to `rec3141/manitoba-micro` (GitHub Pages). `git status` must not show `tools/data/`.

## 9. Textbook

The 📖 button opens `textbook/<level>/` (basic, intermediate, advanced, professional for the k4, g58, g912, pro levels).
Chapters are Markdown in `textbook/src/<level>/`, written to `textbook/SPEC.md`; figures are SVGs in `textbook/src/figures/`.

```bash
python3 tools/check_textbook.py textbook/src/intermediate/*.md   # reading level, sentence length, structure (file:line)
python3 tools/build_textbook.py                                  # all levels; or: build_textbook.py basic --no-pdf
```

The build resolves `[[mag:id]]`, `[[slide:id]]` and `[[term:word]]` against `js/data-real.js` and each level's
`glossary.md`, prints warnings (unknown ids, missing boxes or glossary terms) and always exits 0. It writes
`textbook/index.html`, `textbook/<level>/index.html` (one page per book, styled by `textbook/book.css`, fonts in
`textbook/fonts/`, Literata and Nunito under the OFL) and `textbook/pdf/manitoba-micro-textbook-<level>.pdf` with headless
Chrome (`google-chrome` on the PATH, plus `pdftotext` for the page numbers in the printed contents: the PDF is printed
twice). `tools/deploy-cryomics.sh` uploads `textbook/` without `src/`.

## Where things are

| path | what |
|---|---|
| `tools/datasets.json` | dataset registry |
| `tools/run-dataset-grex.sh` | Grex extraction job |
| `tools/run-reps-metabolism-grex.sh` | Grex job: danaSeq metabolism tables for dereplicated representatives |
| `tools/fetch_dataset.py` | copy inputs into `tools/data/<dataset>/` |
| `tools/cluster_samples.py`, `tools/build_slides.py` | slides and phenotypes |
| `tools/make_dossiers.py`, `tools/chat_brief*.md`, `tools/check_chat.py`, `tools/build_mag_js.py` | chat text |
| `tools/fuzz_chat.py` | chat model test harness |
| `docs/curriculum-mb.md`, `docs/vocab/` | curriculum and graded vocabulary used by the briefs and checker |
| `textbook/`, `tools/build_textbook.py`, `tools/check_textbook.py` | textbook sources, build and reading-level check |
| `relay/`, `tools/deploy-cryomics.sh` | shared chat relay on cryomics.org |
