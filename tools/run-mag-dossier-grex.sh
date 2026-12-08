#!/bin/bash
# Phenotype marker genes per MAG for Manitoba Micro (Grex).
#SBATCH --job-name=mm-dossier
#SBATCH --account=def-rec3141
#SBATCH --partition=genoa
#SBATCH --time=01:00:00
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=16G
#SBATCH --output=/home/rec3141/scratch/project_nanopore/logs/mm-dossier-%j.out
#SBATCH --error=/home/rec3141/scratch/project_nanopore/logs/mm-dossier-%j.err
set -euo pipefail
P=/home/rec3141/scratch/project_nanopore
python3 $P/manitoba_micro/mag_dossier_extra.py $P/mag_freshwater $P/manitoba_micro/out/mag_dossier_extra.json && gzip -f $P/manitoba_micro/out/mag_dossier_extra.json
