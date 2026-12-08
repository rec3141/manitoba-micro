#!/bin/bash
# All per-MAG extracts for one dataset of Manitoba Micro (Grex): depths, KO and Bakta traits, dossier extras.
#SBATCH --job-name=mm-dataset
#SBATCH --account=def-rec3141
#SBATCH --partition=genoa
#SBATCH --time=03:00:00
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=24G
#SBATCH --output=/home/rec3141/scratch/project_nanopore/logs/mm-dataset-%j.out
#SBATCH --error=/home/rec3141/scratch/project_nanopore/logs/mm-dataset-%j.err
set -euo pipefail
P=/home/rec3141/scratch/project_nanopore; S=$P/manitoba_micro; DS=${1:?usage: sbatch run-dataset-grex.sh <dataset> [mag_dir]}; SRC=$P/${2:-mag_$DS}; O=$S/out_$DS
mkdir -p $O
python3 $S/mag_sample_depths.py $SRC $O
R=$O/reps; [ -d $R/per_mag ] || R=''   # from run-reps-metabolism-grex.sh, if it was needed and run first
python3 $S/mag_ko_traits.py $SRC $O/mag_traits.tsv $R
python3 $S/mag_bakta_traits.py $SRC $O/mag_bakta_traits.tsv
python3 $S/mag_dossier_extra.py $SRC $O/mag_dossier_extra.json $R && gzip -f $O/mag_dossier_extra.json
awk -F'\t' 'NR==1 || $1 ~ /^dastool/' $SRC/metabolism/kegg_decoder/kegg_decoder_output.tsv > $O/kegg_decoder_dastool.tsv || true
echo done
