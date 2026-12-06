#!/bin/bash
set -euo pipefail
project="$(cd "$(dirname "$0")/.." && pwd)"
build="$(mktemp -d "${TMPDIR:-/tmp}/agent-stills.XXXXXX")"
trap 'rm -rf -- "$build"' EXIT
cd "$project"
mkdir -p review/stills
CLANG_MODULE_CACHE_PATH="$build/cache" swiftc -O Scene.swift main.swift -o "$build/render"
"$build/render" still \
  0 review/stills/00.png \
  2 review/stills/02.png \
  4 review/stills/04.png \
  6 review/stills/06.png \
  8 review/stills/08.png \
  10 review/stills/10.png \
  12 review/stills/12.png \
  13 review/stills/13.png
cat > review/stills/index.html <<'HTML'
<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Agent Overload — frame review</title>
<style>
* { box-sizing: border-box; }
body { margin: 0; padding: 36px 24px; color: #ececf0; background: #111216; font: 16px/1.5 system-ui, sans-serif; }
main { max-width: 1600px; margin: auto; }
h1 { margin: 0 0 5px; font-size: clamp(24px, 3vw, 36px); }
p { color: #a8abb4; margin: 0 0 26px; }
.grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; }
figure { margin: 0; min-width: 0; }
figcaption { margin-bottom: 8px; font-weight: 650; }
img { display: block; width: 100%; border: 1px solid #41434a; border-radius: 8px; }
a { color: inherit; }
@media (max-width: 800px) { .grid { grid-template-columns: 1fr; } body { padding: 24px 16px; } }
</style></head><body><main>
<h1>Agent Overload — frame review</h1>
<p>Stills rendered from the current scene. Select any frame to see it at full size.</p>
<div class="grid">
HTML
for seconds in 00 02 04 06 08 10 12 13; do
  printf '<figure><figcaption>%s seconds</figcaption><a href="%s.png"><img src="%s.png" alt="Film frame at %s seconds" loading="lazy"></a></figure>\n' "$((10#$seconds))" "$seconds" "$seconds" "$((10#$seconds))" >> review/stills/index.html
done
printf '%s\n' '</div></main></body></html>' >> review/stills/index.html
printf 'Review page: %s/review/stills/index.html\n' "$project"
