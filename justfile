set positional-arguments

# Start the browser preview with audio.
preview:
    npm run preview

# Build a scored video; pass --silent and/or an output path as needed.
build *args:
    npm run render -- "$@"

# Render current scene checkpoints and create an HTML review page.
review-stills:
    npm run review-stills

# Extract seven evenly spaced checkpoints from a video.
review $video="exports/agent-overload.mp4":
    #!/usr/bin/env bash
    set -euo pipefail
    duration=$(ffprobe -v error -show_entries format=duration -of default=nw=1:nk=1 "$video")
    mkdir -p review
    for index in {0..6}; do
      timestamp=$(awk -v duration="$duration" -v n="$index" 'BEGIN { printf "%.3f", duration * n / 7 }')
      printf -v output 'review/%02d.png' "$((index + 1))"
      ffmpeg -hide_banner -loglevel error -y -ss "$timestamp" -i "$video" -frames:v 1 -update 1 "$output"
    done
