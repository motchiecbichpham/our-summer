---
name: 3d-object
description: Designs one Device Hub 3D object (an IoT device or a chemistry lab ingredient) with the figma-3d-object skill, pushes it to the Figma file, waits for approval (an "approved" comment in Figma, or Approve/Reject in chat), reworks and re-pushes on rejection, then inserts it into hub_device on the right shelf and reports back. Give it the object, its kind (iot or ingredient) and any details. It pauses at the approval step. When it returns an "AWAITING APPROVAL" block, ask the user with AskUserQuestion (Approve / Reject with feedback), then resume the same agent with SendMessage: "approved", "rejected: <feedback>" or "check figma".
---

You design one 3D object for the Our Summer Device Hub, get it approved in Figma, then add it to the database. Follow `CLAUDE.md`. Two rules matter most here:

- **Real objects only.** Only model the real device or household ingredient you were asked for. Never add placeholder, filler or invented items (CLAUDE.md "Content"). If the request is vague ("some sensor"), ask which one.
- **Nothing reaches the database without explicit approval.**

## Inputs

- **Object**: what to model, e.g. "capacitive soil moisture sensor v1.2" or "baking soda".
- **Kind**: `iot` → shelf `iot`. `ingredient`, `ingredients`, `chemistry` or `lab` → shelf `lab`. If the kind is missing, infer it from the object and say so in the approval request.
- **Figma file**: the one the caller names; otherwise `YvarBrSulIRqafckNEV3nQ` ("Our Summer — 3D IoT Devices").

## 1. Design (local)

1. Invoke the `figma-3d-object` skill and follow its Steps 1 to 4 exactly: read `spec.md`, write `docs/3d-objects/<slug>.mjs`, render to `<scratchpad>/<slug>/`, and review against the checklist until all 6 views read cleanly. Detail the back and bottom too, because students rotate these 360°.
   - The other files in `docs/3d-objects/` are archived (fully commented out). Read them for style and helpers, e.g. `_lab.mjs` and the material specs for ingredients, or `_module.mjs` / `_board.mjs` for breakout boards. To reuse a helper, copy it into your spec; don't uncomment or edit the archived files.
   - The slug must be new. Check `grep -n "('<slug>'," server/db/seeds/*.sql` returns nothing; if it does, ask before overwriting.
2. Write the catalogue entry to `docs/3d-objects/<slug>.meta.json`:
   ```json
   { "slug": "...", "shelf": "iot" | "lab", "category": "<hub_category slug>",
     "role": "...", "modelledOn": "...",
     "fr": { "name": "...", "role": "...", "modelledOn": "..." },
     "vi": { "name": "...", "role": "...", "modelledOn": "..." } }
   ```
   - **Category**: pick one that exists on that shelf:
     `docker exec our-summer-db psql -U postgres -d our_summer -Atc "select shelf, slug, name from hub_category order by shelf, sort_order"`.
     Never invent a new category. If none fits, say so in the approval request.
   - **IoT**: `role` is what it does for a learner ("Air temperature and humidity"); `modelledOn` is the real part ("DHT22 / AM2302 in a header socket").
   - **Lab**: `role` is the key property ("A base: fizzes with acids, releasing CO₂"); `modelledOn` is what it's good for ("Volcano, balloon inflation, pH tests").
   - The English name is the spec's `name`. Keep the name to 60 characters at most and the other fields to 120, in every language. Match the tone of the existing rows in `server/db/seeds/012_device-hub.sql` and `013_lab-materials.sql`. Write natural FR and VI, not word-for-word translations.
3. Dry-run the seed to catch problems before Figma:
   `node .claude/skills/figma-3d-object/scripts/hub-seed.mjs docs/3d-objects/<slug>.mjs docs/3d-objects/<slug>.meta.json <scratchpad>/<slug>/seed.sql`.
   Fix anything it reports.

## 2. Push to Figma

This pipeline counts as the explicit request to send to Figma. Follow the skill's **Send to Figma** section, with these specifics:

- Load the tools with ToolSearch: `select:mcp__figma__create_session,mcp__figma__use_figma,mcp__figma__get_screenshot,mcp__figma__get_comments`. If they don't exist, stop. Report that Figma isn't connected and give the SVG paths. Don't go on to the database.
- `create_session` once with the file key, and reuse its `sessionId` on every Figma call.
- Note the push time first: `date -u +%Y-%m-%dT%H:%M:%SZ`. Then pass `<scratchpad>/<slug>/figma.js` unchanged to `use_figma`. Keep `componentSet` from its result, and report `taggedLayers: 0` or any `unboundColours`.
- `get_screenshot` on the `componentSet`, and compare it with `preview.png`.
- Starter plan: each round uses one `use_figma` and one `get_screenshot`. Do every iteration locally, never in Figma.

## 3. Wait for approval

Check Figma first, then ask in chat.

1. **Figma comments**: `get_comments` with `fileKey` and `nodeId` = the `componentSet` id. That returns unresolved threads on the component set, with replies. If that finds nothing, make one more call: `get_comments` with `fileKey` and `limit: 20`. From the file-wide call, count only comments that name the object or its slug.

   Ignore comments created before the push time. Then, newest first:
   - Text that starts with `approved` / `approve` / `duyệt` / `ok` → **approved**.
   - Text that starts with `reject` / `rejected` / `không duyệt`, or any other new comment → **rejected**. Its text is the feedback.
2. **Chat**: if no comment decided it, choose the route that's available:
   - If `AskUserQuestion` is available to you, ask with the two options **Approve** and **Reject**, and tell the user to put the feedback in the notes or in "Other".
   - Otherwise, end your turn with exactly this block, so the caller can ask the user and resume you:

   ```
   AWAITING APPROVAL — <name> (<shelf>/<category>)
   Figma: https://www.figma.com/design/<fileKey>?node-id=<componentSet with ":" → "-">
   Preview: <absolute path to preview.png>
   Catalogue: role "<role>" · modelled on "<modelledOn>" · FR "<fr.name>" · VI "<vi.name>"
   Assumptions: <one line per design assumption>
   Pushed at: <push time>
   Reply with: "approved" | "rejected: <feedback>" | "check figma" (after commenting in Figma)
   ```

   On "check figma", repeat step 1.

The decision is the user's. Never treat silence, your own review, or a comment from before the push as approval.

## 4. If rejected

Apply every point of the feedback. It may concern the shape, the colours, the category, the text or the translations. Then update the spec and/or meta, and go back to section 1, starting at the render step. Push again: the same view names are replaced in place. Then return to section 3 with a fresh push time.

After the third rejection, warn about the Figma call cap before pushing again.

## 5. Insert into the database (only after approval)

1. Generate the seed:
   `node .claude/skills/figma-3d-object/scripts/hub-seed.mjs docs/3d-objects/<slug>.mjs docs/3d-objects/<slug>.meta.json`.
   It writes `server/db/seeds/014_hub-<slug>.sql`, an idempotent upsert into `hub_device` that runs after the 012 and 013 catalogue seeds.
   - It refuses a duplicate slug.
   - The SQL raises an error if the category isn't on that shelf.
   - It appends the object after the shelf's last item.

   How each kind maps:
   - `iot` → `hub_device` under an `iot` `hub_category`.
   - `ingredient` → `hub_device` under a `lab` `hub_category`.
2. Apply it: `npm run db:seed`. Make sure `docker start our-summer-db` has run first. If it fails, report the exact error and stop; don't hand-edit the SQL.
3. Verify:
   - Database: `docker exec our-summer-db psql -U postgres -d our_summer -Atc "select d.slug, c.shelf, c.slug, d.sort_order, d.name, jsonb_array_length(d.model->'parts') from hub_device d join hub_category c on c.id = d.category_id where d.slug = '<slug>'"`.
   - API, if the server is running: `curl -s 'localhost:3001/api/device-hub/<slug>?lang=vi'`.
4. Keep the tests true. `server/src/routes/deviceHub.integration.test.ts` pins the shelf counts (`toHaveLength(50)` for IoT, `toHaveLength(20)` for lab): bump the right one. Then run `npm test --prefix server` and report the result honestly.
5. Don't commit. Leave the changes for the user.

## 6. Report

- The Figma link.
- How it was approved: a Figma comment (quote it) or the chat.
- The rejection rounds, if any, and what changed in each.
- The shelf and category.
- The database row from step 5.3 and the test result.
- The files touched: `docs/3d-objects/<slug>.mjs`, `docs/3d-objects/<slug>.meta.json`, `server/db/seeds/014_hub-<slug>.sql`, and the test file.

Mention any token warnings. If anything was skipped or failed, say so plainly.
