# Images

Every image belongs to the case study or experiment that shows it, and is stored in the database
(`bytea`). Nothing is served from `client/public/`. The API returns a URL for each image, and the
client only renders the URLs it receives.

## Tables (migration `011_images.sql`)

One image table per owner, keyed by `key`:

| Table | Key | Owner | Holds |
| ----- | --- | ----- | ----- |
| `case_study_image` | `(case_study_id, key)` | `case_study`, cascade delete | `key = 'cover'` |
| `experiment_image` | `(experiment_id, key)` | `experiment`, cascade delete | `cover`, and one picture per view of each material used in the experiment |

`key` is `cover` or `material/<material slug>/<view>`, where `<view>` is `front-right`, `back-right`,
`back-left`, `front-left`, `top` or `bottom`. A `check` enforces that pattern. That a material key
names one of the experiment's `materials` is checked by the content validator
(`server/src/content/validate.ts`), not by a foreign key. `013_image_keys.sql` converts a database
that still has the old `role` column and the `experiment_material_image` table.

Every table has the same columns for the picture itself:

| Column | Type | Description |
| ------ | ---- | ----------- |
| `content_type` | `text`, enum | `image/jpeg`, `image/png`, `image/webp` or `image/svg+xml` |
| `data` | `bytea`, 1 byte to 2 MB | The file |
| `sha256` | `text`, generated | Hex SHA-256 of `data`. Used for the URL version and the `ETag` |

The alt text stays with the owner (`cover_image_alt` and its translations), and the material name
is the alt text for material views.

## API

| URL | Image |
| --- | ----- |
| `GET /api/case-studies/:slug/images/cover` | Case cover |
| `GET /api/experiments/:slug/images/cover` | Experiment cover |
| `GET /api/experiments/:slug/materials/:material/images/:view` | Material view |

- Only images of published cases and experiments are served. Anything else returns 404.
- The JSON responses build the URLs and add `?v=<first 12 hex chars of sha256>`. A request with the
  current version is cached for a year (`immutable`), and any other request is `no-cache` with an `ETag`.
  When the file changes, its URL changes too.
- Every image is sent with `X-Content-Type-Options: nosniff` and a `sandbox` CSP, so an SVG opened
  directly cannot run scripts.
- Covers: `coverImage: { url, alt }`. Materials in the experiment detail: `images: [{ view, url }]`,
  in the order of the views listed above. The material card only shows materials that have images.

## Adding or replacing an image

Images are seeded like any other content, in `server/db/seeds/011_<slug>-images.sql`, as base64
inside a dollar-quoted string (the seed removes the line breaks and decodes it). Get the base64 with
`base64 -b 120 -i <file>`. The upsert only writes when the bytes changed, so the file is safe to run twice.
