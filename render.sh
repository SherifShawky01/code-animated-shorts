#!/bin/sh
# render + loudness-normalize: sh render.sh <Comp> <out name>
mkdir -p out
npx remotion render src/index.ts $1 out/$2_raw.mp4 --concurrency=2 --log=error > out/$2.log 2>&1 || { head -c 1500 out/$2.log; exit 1; }
ffmpeg -y -loglevel error -i out/$2_raw.mp4 -c:v copy -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:a aac -b:a 192k out/$2.mp4 && ls -la out/$2.mp4
