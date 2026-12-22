#!/bin/sh
# frames of a rendered video: sh sheet.sh <mp4> <every n sec> <out jpg>
ffmpeg -y -loglevel error -i "$1" -vf "fps=1/$2,scale=270:-1,tile=8x4" -frames:v 1 "$3"
