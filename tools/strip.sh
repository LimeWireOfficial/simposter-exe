#!/bin/sh
# tools/strip.sh clip.mp4 out.jpg [n=8] — contact strip of n evenly spaced frames
n=${3:-8}; d=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$1")
ffmpeg -y -v error -i "$1" -vf "fps=$n/$d,scale=180:-1,tile=${n}x1" -frames:v 1 "$2"
