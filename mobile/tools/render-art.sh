#!/bin/sh
# Renders the interface art (assets/art/*.svg, exported from the Figma file "Our Summer: kid-friendly mobile
# redesign") to the PNGs the app ships (assets/images/), at 1x, 2x and 3x, with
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
      "$PWD/assets/art/$1.svg" "$w" "$h" > "$TMP/$2$suffix.html"
    "$CHROME" --headless --user-data-dir="$TMP/profile-$2" --disable-gpu --hide-scrollbars --allow-file-access-from-files \
      --default-background-color=00000000 --window-size="$w,$h" \
      --screenshot="$PWD/assets/images/$2$suffix.png" "file://$TMP/$2$suffix.html" >/dev/null 2>&1
  done
}

render pin pin 222 285 &
render pin-head pin-head 64 64 &
for world in life-science chemistry-lab ai-basics; do render "cover-$world" "cover-$world" 120 120 & done
wait
# The page scenes, each at the size Figma draws it (src/components/brand/sceneArt.ts has the same sizes).
render scene-splash scene-splash 390 844 &
render scene-welcome scene-welcome 390 520 &
render scene-sign-in scene-sign-in 390 360 &
render scene-lab-bench scene-lab-bench 390 560 &
render scene-done scene-done 390 470 &
wait
for scene in home toy-box guess; do render "scene-$scene" "scene-$scene" 390 330 & done
render scene-ai-lesson scene-ai-lesson 390 300 &
render scene-me scene-me 390 250 &
wait
for scene in lab-header life-science ai-header; do render "scene-$scene" "scene-$scene" 390 252 & done
wait
