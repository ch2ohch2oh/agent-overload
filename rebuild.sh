#!/bin/bash
set -euo pipefail

project="$(cd "$(dirname "$0")" && pwd)"
audio_mode=mixed
if [[ "${1:-}" == "--silent" ]]; then
  audio_mode=silent
  shift
fi
output_file="${1:-$PWD/exports/agent-overload.mp4}"
case "$output_file" in
  /*) ;;
  *) output_file="$PWD/$output_file" ;;
esac
mkdir -p "$(dirname "$output_file")"

if [[ -e "$output_file" ]]; then
  printf 'Output already exists at %s\n' "$output_file" >&2
  exit 1
fi

build="$(mktemp -d "$project/.render.XXXXXX")"
trap 'rm -rf -- "$build"' EXIT
cd "$project"

CLANG_MODULE_CACHE_PATH="$build/cache" swiftc -O Scene.swift main.swift -o "$build/render"
inputs=(-f rawvideo -pixel_format bgra -video_size 1920x1080 -framerate 60 -i pipe:0)
mapping=(-map 0:v:0)
if [[ "$audio_mode" == mixed ]]; then
  python3 sound.py "$build/keyboard.wav"
  ffmpeg -hide_banner -loglevel error -i 'audio/keystroke-tension.m4a' -i "$build/keyboard.wav" \
    -filter_complex "$(cat audio/mix.ffgraph)" -map '[mix]' -c:a pcm_s16le "$build/mix.wav"
  inputs+=(-i "$build/mix.wav")
  mapping+=(-map 1:a:0 -c:a aac -b:a 128k)
fi

"$build/render" | ffmpeg -hide_banner -loglevel error -stats "${inputs[@]}" "${mapping[@]}" \
  -vf 'scale=out_color_matrix=bt709,format=yuv420p' \
  -c:v libx264 -preset fast -crf 15 -profile:v high \
  -colorspace bt709 -color_trc bt709 -color_primaries bt709 \
  -movflags +faststart \
  -metadata 'title=Agent Overload' -metadata 'comment=Staged macOS desktop rendering' \
  "$build/export.mp4"

cp -n "$build/export.mp4" "$output_file"
printf '%s\n' "$output_file"
