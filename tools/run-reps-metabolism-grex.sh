#!/bin/bash
# Per-representative-MAG KO tables, KEGG module completeness and KEGG-Decoder for one dataset (Grex).
# danaSeq computes these only for the individual binners' bins and DAS Tool bins; when dereplication picks
# Binette or MAGScoT bins as representatives, they have none. This re-runs danaSeq's own helpers on the
# representatives, with the danaSeq container. Usage: sbatch run-reps-metabolism-grex.sh <dataset> [mag_dir]
#SBATCH --job-name=mm-repsmeta
#SBATCH --account=def-rec3141
#SBATCH --partition=genoa
#SBATCH --time=04:00:00
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=2
#SBATCH --mem=48G
#SBATCH --output=/home/rec3141/scratch/project_nanopore/logs/mm-repsmeta-%j.out
#SBATCH --error=/home/rec3141/scratch/project_nanopore/logs/mm-repsmeta-%j.err
set -euo pipefail
P=/home/rec3141/scratch/project_nanopore; DS=${1:?dataset}; SRC=$(realpath $P/${2:-mag_$DS}); O=$P/manitoba_micro/out_$DS/reps
# Grex has no apptainer on the batch PATH (and `module load singularity` no-ops): name the binary directory
export PATH=/opt/singularity-ce-4.4.1/bin:$PATH
DANA=$(realpath /home/rec3141/GENICE/danaSeq/mag_analysis); SIF=$(realpath $DANA/.danaseq-mag-analysis.sif)  # real paths: symlinks are not visible inside the container
PR=$(realpath $P)
mkdir -p $O && O=$(realpath $O) && cd $O
for f in $SRC/binning/derep/representatives/*.fa; do m=$(basename $f .fa); grep '^>' $f | sed "s/^>\([^ ]*\).*/\1\t$m/"; done > contig2bin.tsv
echo "contigs: $(wc -l < contig2bin.tsv)  MAGs: $(cut -f2 contig2bin.tsv | sort -u | wc -l)"
rm -rf per_mag
export APPTAINER_CACHEDIR=/home/rec3141/scratch/apptainer_cache APPTAINER_TMPDIR=/home/rec3141/scratch/apptainer_cache/tmp; mkdir -p $APPTAINER_TMPDIR
apptainer exec -B $PR -B $DANA $SIF bash -c "source /opt/conda/etc/profile.d/conda.sh && conda activate /opt/conda/envs/dana-mag-classify && \
  python3 $DANA/bin/map_annotations_to_bins.py --annotations $SRC/metabolism/merged/merged_annotations.tsv --contig2bin contig2bin.tsv \
    --gff $SRC/annotation/bakta/basic/annotation.gff3 --outdir per_mag --community community.tsv && rm -f community.tsv && \
  python3 $DANA/bin/kegg_module_completeness.py --input per_mag --output module_completeness.tsv"
apptainer exec -B $PR -B $DANA $SIF bash -c "source /opt/conda/etc/profile.d/conda.sh && conda activate /opt/conda/envs/dana-mag-pathviz && \
  python3 $DANA/bin/prepare_keggdecoder_input.py --input per_mag --output keggdecoder_input.tsv && \
  KEGG-decoder -i keggdecoder_input.tsv -o kegg_decoder_output.tsv -v none" || echo "KEGG-Decoder failed" >&2
ls per_mag | wc -l; wc -l module_completeness.tsv kegg_decoder_output.tsv
