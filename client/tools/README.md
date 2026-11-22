# Dev tools

## Kit cover renderer (`kit-cover.html`)

Renders a kit's 3D model as a still image, for case study covers. It uses the same models as the
case page, so covers match the 3D view. With `npm run dev:client` running:

```sh
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new \
  --enable-unsafe-swiftshader --hide-scrollbars --window-size=1280,720 \
  --virtual-time-budget=8000 --screenshot=/tmp/cover.png \
  "http://localhost:5173/tools/kit-cover.html?view=robot&yaw=0&pitch=0.12&dist=1050"
sips -s format jpeg -s formatOptions 82 /tmp/cover.png --out /tmp/cover.jpg
base64 -b 120 -i /tmp/cover.jpg
```

Paste the base64 into the case's image seed (`server/db/seeds/011_<slug>-images.sql`): covers live
in the database, see `docs/data-model/images.md`.

Query parameters: `view` (`kit`, `robot`, `controller`, `panel`), `yaw` and `pitch` (radians;
`yaw=0` is the front), `dist` (camera distance) and `tx`, `ty`, `tz` (the point the camera looks at).
Covers are 1280×720 and should stay under 200 KB.
