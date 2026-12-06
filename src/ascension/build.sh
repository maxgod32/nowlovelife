#!/bin/sh
# Minifies the ascension parts (needs esbuild: npm i esbuild) and writes them into public/index.html.
# Usage: ESBUILD=/path/to/esbuild sh src/ascension/build.sh   (run from the repository root)
set -e
D=src/ascension
EB=${ESBUILD:-npx esbuild}
$EB $D/part_ascend.js --minify --target=es2017 --log-level=warning --outfile=$D/part_ascend.min.js
$EB $D/part_ascend.css --minify --target=safari14 --log-level=warning --outfile=$D/part_ascend.min.css
python3 $D/inject.py
rm -f $D/part_ascend.min.js $D/part_ascend.min.css
