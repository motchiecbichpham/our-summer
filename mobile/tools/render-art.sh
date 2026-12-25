#!/bin/sh
# Renders the interface art (assets/art/*.svg; the scenes and tiles are drawn by tools/draw-scenes.py) to the PNGs the app ships (assets/images/), at 1x, 2x and 3x, with
# headless Chrome (the only SVG renderer this repo can count on). Run it after changing an SVG:
#   sh tools/render-art.sh
# React Native picks the @2x/@3x file for the screen; the native splash uses pin@3x.png (app.config.ts).
set -eu
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# render <svg name> <output name> <1x width> <1x height>
render() {
  for scale in 1 2 3; do
    w=$(( $3 * scale )); h=$(( $4 * scale ))
    suffix=$([ "$scale" = 1 ] && echo "" || echo "@${scale}x")
    printf '<html><body style="margin:0"><img src="file://%s" style="display:block;width:%spx;height:%spx"></body></html>' \
      "$PWD/assets/art/$1.svg" "$w" "$h" > "$TMP/page.html"
    "$CHROME" --headless --disable-gpu --hide-scrollbars --allow-file-access-from-files \
      --default-background-color=00000000 --window-size="$w,$h" \
      --screenshot="$PWD/assets/images/$2$suffix.png" "file://$TMP/page.html" >/dev/null 2>&1
  done
}

render pin pin 185 238
render cover-life-science cover-life-science 200 200
render cover-chemistry-lab cover-chemistry-lab 200 200
render cover-ai-basics cover-ai-basics 200 200
render scene-meadow scene-meadow 390 460
render scene-rainbow scene-rainbow 390 460
render scene-splash scene-splash 390 844
for tile in flask bolt atom magnet; do render "tile-$tile" "tile-$tile" 64 64; done
