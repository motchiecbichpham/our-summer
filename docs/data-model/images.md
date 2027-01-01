# Images

Covers are stored in the database (`bytea`) on the row they belong to. The flat views of a Device Hub object are
not stored at all: the server draws them from the object's 3D model. Nothing is served from `client/public/`. The
API returns a URL for each image, and the client only renders the URLs it receives.

## Where images live (migration `018_cover_columns.sql`, 2026-11-24)

| Image | Stored in | Key |
| ----- | --------- | --- |
| Case study cover | `case_study.cover_image`, `cover_image_type`, `cover_image_sha256` | the case row |
| Experiment cover | `experiment.cover_image`, `cover_image_type`, `cover_image_sha256` | the experiment row |
| Life Science course or exercise cover | `life_science_course` / `life_science_exercise`: the same three columns | the course or exercise row |
| View of a Device Hub object (ingredient, equipment, IoT device) | not stored: drawn from `hub_device.model` | `(slug, view)` |

`<view>` is `front-right`, `back-right`, `back-left`, `front-left`, `top` or `bottom`: the 6 cameras of the 3D
pipeline. An experiment's material shows the views of the hub object with the same slug; a material with no hub
object has none.

`case_study_image` and `experiment_image` were dropped on 2026-11-24. `018_cover_columns.sql` copies their covers
into the owner's row, then drops them, and drops `hub_device_image` (the material views, briefly stored per hub
object on the same day).

## Drawing the hub views

`server/src/hub/render.ts` is a port of the design views of the 3D pipeline's renderer
(`.claude/skills/figma-3d-object/scripts/core.mjs`), with the light-theme palette in `server/src/hub/palette.ts`.
It draws the `parts` of the model as an SVG on request and keeps it in memory until the model changes.
`server/src/hub/render.test.ts` checks that the server and the pipeline draw the same bytes for every model in the
seeds, from all 6 views, and that the palette matches `PALETTE_TOKENS` and `tokens.css`. When the drawing changes,
change both renderers and bump `RENDER_VERSION`.

The version of a hub view is `sha256("<RENDER_VERSION>:<md5 of model>")`, so editing the model or the renderer
changes the URL.

Cover columns:

| Column | Type | Description |
| ------ | ---- | ----------- |
| `cover_image_type` | `text`, enum | `image/jpeg`, `image/png`, `image/webp` or `image/svg+xml` |
| `cover_image` | `bytea`, 1 byte to 2 MB | The file. A cover is optional, but its bytes and type are set together (check) |
| `cover_image_sha256` | `text`, generated | Hex SHA-256 of the file. Used for the URL version and the `ETag` |

The alt text stays with the owner (`cover_image_alt` and its translations), and the material name is the alt text
for material views.

## API

| URL | Image |
| --- | ----- |
| `GET /api/case-studies/:slug/images/cover` | Case cover (published cases only) |
| `GET /api/experiments/:slug/images/cover` | Experiment cover (published experiments only) |
| `GET /api/life-science-courses/:slug/images/cover` | Course cover (published courses only) |
| `GET /api/life-science-exercises/:slug/images/cover` | Exercise cover (published exercises only) |
| `GET /api/device-hub/:slug/images/:view` | View of a hub object, drawn as SVG (public, like the hub) |

- Anything else returns 404.
- The JSON responses build the URLs and add `?v=<first 12 hex chars of the version>` (the cover's sha256, or the
  hub view version above). A request with the current
  version is cached for a year (`immutable`), and any other request is `no-cache` with an `ETag`. When the file
  changes, its URL changes too.
- Every image is sent with `X-Content-Type-Options: nosniff` and a `sandbox` CSP, so an SVG opened directly cannot
  run scripts.
- Covers: `coverImage: { url, alt }`. Materials in the experiment detail: `images: [{ view, url }]`, in the order of
  the views listed above. The material card only shows materials that have images, that is, a hub object.

## Adding or replacing an image

- A cover is seeded as base64 inside a dollar-quoted string (the seed removes the line breaks and decodes it): an
  `update case_study` / `update experiment … set cover_image = …, cover_image_type = …` in the owner's seed
  (`011_<slug>-images.sql`, or the experiment's own seed). Get the base64 with `base64 -b 120 -i <file>`. It only
  writes when the bytes changed, so it is safe to run twice.
- A hub object view: change the object's model (the 3D pipeline, then its seed). The views follow.
