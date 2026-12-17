#!/usr/bin/env bash
# Join the rendered chunks and the sound into the final film.
set -euo pipefail
TITLE=$(python3 -c "import json;print(json.load(open('public/job/timeline.json')).get('title') or 'Follow The Ledger')")
NAME=$(echo "$TITLE" | tr -cd '[:alnum:] ._-' | sed 's/  */ /g')
for f in $(ls out/chunk_*.mp4 | sort); do echo "file '$(basename $f)'"; done > out/chunks.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/chunks.txt -c copy out/video_only.mp4
ffmpeg -y -loglevel error -i out/video_only.mp4 -i public/job/mix.wav -c:v copy -c:a aac -b:a 192k -shortest -movflags +faststart "out/${NAME}.mp4"
echo "out/${NAME}.mp4"
