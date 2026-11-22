# Tech debt

Known shortcuts that are fine for now and need a decision later. Each entry says when to act.

## Deleting a device or material in use isn't blocked

**Status:** accepted for now (content only enters through the seeds)
**Act when:** content can be edited outside the seeds (an admin UI or a content API)

Since [one table per content object](superpowers/specs/2026-11-22-content-as-objects-design.md), a case study links its devices and an experiment its materials by slug inside `jsonb` (`case_study.devices[].device`, `experiment.materials[].material`). The database no longer has a foreign key there, so it lets you delete a device or material that is still used, and the queries then drop it from the case without an error. Practice facts, list lengths and image keys aren't checked by the database either.

Today `server/src/db/content.integration.test.ts` runs the content validator (`server/src/content/validate.ts`) on every seeded object, so a bad seed fails the tests. When content gets another write path, run the `validate*` functions at the route boundary on that path, and refuse a delete of a device or material that some object still names.

## 3D device models are hand-coded per kit

**Status:** accepted for now (1 case, 1 kit: Butter Bot)
**Act when:** a second kit needs 3D models, or a device is needed in more than one kit

### Today

- The Butter Bot and its devices are drawn in code in `client/src/three/kits/butterBot.ts`, built from three.js primitives with `ModelBuilder`.
- The devices (temp/humidity, gas, PIR, LED, IR, speaker, controller) are defined inside the kit file, so they can't be reused by another kit.
- `client/src/three/kitSlugs.ts` lists by hand the device slugs (`KIT_DEVICE_SLUGS`), attachment points (`KIT_ANCHORS`), base (`KIT_BASE`) and scenery (`KIT_SCENERY`) for each kit.
- The database (`kit`, `device`, `case_study.devices`) stores the facts and translations, but not the models.

### Problems

1. **Devices can't be shared.** If another kit uses the same temperature sensor or LED, its code has to be copied or pulled out first.
2. **Device lists are kept in two places.** The device slugs are in the seeds and also written by hand in `kitSlugs.ts`. If a device is added to the seeds but not to the client list, it shows no 3D model and nothing warns about it.
3. **This doesn't scale to many devices.** Each device is hundreds of lines of code, every change needs a deploy, and only developers can add one. At hundreds or thousands of devices this stops working.

### Plan

**Step 1: one model per device (do this when the second kit arrives)**

- Move each device into its own file, such as `client/src/three/devices/tempHumiditySensor.ts`, with its shape and anchors. The list of models is keyed by the device slug used in the database.
- Kits only put existing devices together: which device is the base, where the others mount, and what scenery appears.
- Build `KIT_DEVICE_SLUGS` and `KIT_ANCHORS` from these definitions instead of writing them by hand.
- Add a test that every device slug in the seeds either has a model or is deliberately listed as having none.

**Step 2: models as files, not code (do this when devices are added often, or by people who aren't developers)**

| What | Where |
|---|---|
| Model (shape, parts, materials) | A `.glb` file in object storage behind a CDN (e.g. S3, Cloudflare R2). Up to a few hundred files can sit in `client/public/models/` |
| Facts: slug, name, maker, translations | Postgres, as today |
| Where the model is | New `device.model_url` column, plus a version or hash so caches refresh |
| Attachment points | Named empty points in the `.glb` (e.g. `anchor:port`), so the model and its anchors stay together |
| How a kit is put together (base, mount spots) | Postgres rows for the kit and its devices |

- The client gets the device list from `/api` and loads only the `.glb` files it needs (with `GLTFLoader`, inside `client/src/three/`, still a lazy chunk).
- **Keeping the style:** name each material after a 3D colour token (`blue`, `sand`, `ink-2`, ...). When a model loads, the loader replaces each material with the colour from that `--color-3d-*` CSS token, so themes keep working and every device looks consistent.
- **Moving the current models:** export the existing Butter Bot devices to `.glb` with three.js's `GLTFExporter`. Nothing has to be redrawn.
- **Don't** store model files as blobs in Postgres: that makes the database heavy, slows backups, and a CDN can't cache them.
