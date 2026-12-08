#!/bin/bash
# Summarise per-MAG per-sample depth for Manitoba Micro slides (Grex).
#SBATCH --job-name=mm-magdepth
#SBATCH --account=def-rec3141
#SBATCH --partition=genoa
#SBATCH --time=01:00:00
#SBATCH --ntasks=1
#SBATCH --cpus-per-task=1
#SBATCH --mem=8G
#SBATCH --output=/home/rec3141/scratch/project_nanopore/logs/mm-magdepth-%j.out
#SBATCH --error=/home/rec3141/scratch/project_nanopore/logs/mm-magdepth-%j.err
set -euo pipefail
P=/home/rec3141/scratch/project_nanopore
python3 $P/manitoba_micro/mag_sample_depths.py $P/mag_freshwater $P/manitoba_micro/out
