# Feature spec: Case study list

Status: built, 2026-11-21

Builds on:
- [Home page spec](home-page.md): the header bar.
- [Case study data model](../data-model/case-study.md): approved 2026-11-21.

## Goal

The home page body shows every published case study as a grid of cards. Each card shows the cover image, the case name, the short description and the IoT devices the student will use. Students browse the cases page by page.

## Out of scope

- The case study detail page (the story, characters and mission). Clicking a card goes to `/case-studies/:slug`, built by the [detail spec](case-study-detail.md).
- Search and filters: see [Search and filters spec](case-study-search-filters.md). Student-chosen sorting is still out of scope.
- Admin screens. Content is added with SQL seed files.
- Translated content (FR, VI). English only, as decided in the data model.
- Image uploads. Covers are static files.

## Changes to the home page (Part 1)

- **Nav:** the first nav item "Learn" becomes **Case Studies** (id `cases`, icon `book`). It stays active on the home page.
- **Scrolling:** the header stays fixed and only the body scrolls. This replaces "no scrollbar on desktop".
- **Routing:** add `react-router` (approved).

| Route | Page |
| ----- | ---- |
| `/` | Case study list |
| `/case-studies/:slug` | "Coming soon" placeholder |
| `/?preview` | Design preview, unchanged |

## Database

This feature creates the whole approved model, so later features don't need another migration for it.

- **Migration:** `server/db/migrations/001_case_studies.sql` creates `case_study`, `case_study_character`, `device` and `case_study_device` exactly as described in `docs/data-model/case-study.md`, with all constraints and the `(status, sort_order, id)` index. An `updated_at` trigger keeps `updated_at` current.
- **Seed:** `server/db/seeds/001_case_studies.sql` adds the devices, the two real cases (Siberia heating, Tet cabbage) with every required story field and their characters, and links each case to its devices.
- **Dev seed:** `server/db/seeds/dev_002_filler_cases.sql` adds 14 filler published cases and 1 draft case, for testing pagination and drafts. It is never run in production.
- **Scripts in `server/package.json`:**
  - `db:migrate` runs the migration files in order.
  - `db:seed` runs the seed files.
  - `db:seed:dev` also runs the dev seeds.

  They run each file in its own transaction with a small Node script (`server/src/scripts/db.ts`) instead of `psql`, because `psql` isn't installed on every machine. Every file can be run twice safely: `create table if not exists`, and `insert … on conflict (slug) do nothing`.

## API

### `GET /api/case-studies`

**Query parameters**

| Name | Type | Default | Rules |
| ---- | ---- | ------- | ----- |
| `page` | integer | 1 | 1 or more |
| `pageSize` | integer | 12 | 1 to 48 |

**200 response.** It contains only what the card needs; the story fields are left out.

```json
{
  "items": [
    {
      "id": 1,
      "slug": "siberia-heating",
      "name": "Keep warm in Oymyakon",
      "shortDescription": "Winter drops below −50°C. Help Grandma Anya's house heat itself before the pipes freeze.",
      "coverImage": { "url": "/images/cases/siberia-heating.jpg", "alt": "A wooden house under deep snow at dusk" },
      "locationName": "Oymyakon, Siberia",
      "countryCode": "RU",
      "domain": "smart_home",
      "ageGroup": "secondary",
      "difficulty": 1,
      "estimatedMinutes": 30,
      "devices": [
        { "slug": "temperature-sensor", "name": "Temperature sensor", "kind": "sensor", "quantity": 1 },
        { "slug": "microcontroller", "name": "Microcontroller", "kind": "controller", "quantity": 1 }
      ]
    }
  ],
  "page": 1,
  "pageSize": 12,
  "total": 16,
  "totalPages": 2
}
```

**Rules**

- Only `status = 'published'` cases are returned or counted.
- Order: `sort_order` ascending, then `id` ascending, so pages stay stable.
- `devices` are ordered by `case_study_device.position`. A case with no devices has `devices: []`.
- A page past the end returns `200` with `items: []` and the real `total` and `totalPages`.
- No published cases returns `items: []`, `total: 0`, `totalPages: 0`.
- An invalid `page` or `pageSize` (not a whole number, or out of range) returns `400`, for example `{ "error": "pageSize must be an integer from 1 to 48" }`. Unknown parameters are ignored.
- A database failure returns `500` with `{ "error": "Could not load case studies" }`. The real error is only logged on the server.
- Field names are camelCase in JSON and snake_case in the database. The conversion happens in the db layer.

**Implementation**

- **Route** `server/src/routes/caseStudies.ts`: validates the query, calls the db layer and sends the response. No SQL and no business logic here.
- **Queries** `server/src/db/caseStudies.ts`: uses the shared `pool`, parameterized queries and typed rows.
- **At most 3 queries per request:**
  1. a count
  2. one page of cases (`limit $1 offset $2`)
  3. the devices for those cases (`where case_study_id = any($1)`)

  Never one query per card.
- **Response types:** `server/src/types/caseStudy.ts`. The client keeps a matching copy in `client/src/api/types.ts`.
- **Wiring:** `server/src/index.ts` mounts the router at `/api/case-studies`.

## Frontend

### Page layout

```text
┌ header (fixed) ───────────────────────────────────────────────────────┐
├───────────────────────────────────────────────────────────────────────┤
│  CASE STUDIES                                                         │
│  Real problems from around the world. Pick one and build the fix.     │
│  ● sensor  ■ controller  ▲ actuator  ◆ connectivity                   │
│                                                                       │
│  ┌ card ────┐  ┌ card ────┐  ┌ card ────┐                             │
│  └──────────┘  └──────────┘  └──────────┘                             │
│  ┌ card ────┐  ┌ card ────┐  ┌ card ────┐                             │
│  └──────────┘  └──────────┘  └──────────┘                             │
│                                                                       │
│  [← Previous] 1 [2] 3 … 9 [Next →]            Showing 13–24 of 104    │
└───────────────────────────────────────────────────────────────────────┘
```

- Content is at most 1200px wide and centred, with 24px side padding (16px on mobile).
- Columns: 3 at 1200px and wider, 2 from 640 to 1199px, 1 below 640px. Gap 18px.
- The legend explains the device colours.

### Card (`CaseStudyCard`)

```text
┌──────────────────────────────┐
│ cover image 16:9             │
│              [Smart home]    │  domain pill, top-right on the image
├──────────────────────────────┤
│ Oymyakon, Siberia · 30 min   │  location · time (small, muted)
│ Keep warm in Oymyakon        │  name: 17px, weight 800, up to 2 lines
│ Winter drops below −50°C.    │  short description: muted, up to 3 lines
│ Help Grandma Anya's house…   │
│ [● Temperature sensor]       │  device pills, up to 4, then "+N more"
│ [■ Microcontroller] [+2]     │
└──────────────────────────────┘
```

- **The card:**
  - Uses the existing `card` style.
  - On hover it lifts 2px and the border turns ink.
  - With keyboard focus it shows the focus ring.
  - The whole card is one link to `/case-studies/:slug`, and the case name is its accessible name.
- **Cover image:**
  - 16:9, `object-fit: cover`, with only the top corners rounded.
  - `loading="lazy"`, with `alt` from `coverImage.alt`.
  - If the image fails to load, show the stage background colour with the case's first letter.
- **Domain pill:** the label from `domain` (Smart home, Smart city, Smart farm, Health, Environment).
- **Meta line:** `locationName` · `estimatedMinutes` min.
- **Kit line (added 2026-11-21):** "Kit: CircuitMess Butter Bot" below the description, when the case has a kit. The API returns `kit: { slug, name, maker, url } | null`.
- **Short description:** clamped to 3 lines on screen. The full text stays in the HTML for screen readers.
- **Devices:**
  - `Pill` components coloured by kind: sensor = mint, controller = violet, actuator = amber, connectivity = blue.
  - A quantity above 1 shows as "×2" after the name.
  - Up to 4 devices are all shown. With more, the first 3 are shown and "+N more" takes the 4th slot, with the full list in its tooltip (changed 2026-11-21).
  - Each pill is at most half the card wide; a longer name is cut with "…" (screen readers still get the full name).
- **Fixed height (2026-11-21):** every card is the same height, whatever the language or content:
  - the name always takes 2 lines, the description 3 lines and the kit line 1 line, even when shorter or missing
  - the devices always take exactly 2 rows
  - the meta and kit lines are cut with "…" if too long

`ageGroup` and `difficulty` come back from the API but are not shown on the card. They are used by the [filters](case-study-search-filters.md).

### Pagination (`Pagination`, reusable in `components/ui/`)

- Hidden when there is only one page.
- Shows the first page, the last page, the current page and one page on each side, with "…" for gaps.
- The current page uses the green pop style and `aria-current="page"`. Previous and Next are disabled on the first and last page.
- It sits inside `<nav aria-label="Pagination">`, and every item is a real link (`?page=N`), so the keyboard, middle-click and the back button all work.
- A text on the right reads "Showing 13–24 of 104".
- Under 640px it shows only Previous, "Page 2 of 9" and Next.

### Page number in the URL

- The current page is stored in the URL as `/?page=2`. Page 1 is plain `/`.
- Reloading or sharing the URL opens the same page.
- An invalid `page` in the URL (0, -1, `abc`, `1.5`) shows page 1 and replaces the URL with `/`, without adding a history entry.
- Changing page scrolls the body to the top and moves focus to the "Case studies" heading.
- The client always asks for 12 per page.

### Data loading

- `client/src/api/caseStudies.ts` exports `fetchCaseStudies({ page, pageSize, signal })`. It calls the relative URL `/api/case-studies` and throws on a non-2xx response, using the server's `error` message.
- When the page changes, the old request is cancelled with `AbortController`, so an older response never replaces a newer one.
- No caching library for now.

### States

| State | What the student sees |
| ----- | --------------------- |
| Loading | First load: 6 skeleton cards (a grey cover, two text bars and pill bars, with a soft pulse). Later loads keep the current cards, faded (see the [search and filters spec](case-study-search-filters.md)). Announced to screen readers as "Loading case studies" |
| Loaded | The cards and pagination |
| Empty (no published cases) | A centred message: "No case studies yet. Check back soon." |
| Page past the end | "This page doesn't exist." with a link to page 1 |
| Error | A `warn` callout: "We couldn't load the case studies." with a **Try again** button that repeats the same request |

### Files

| File | What it is |
| ---- | ---------- |
| `client/src/pages/HomePage.tsx` | Reads the page from the URL, loads data, shows the states, grid and pagination |
| `client/src/pages/CaseStudyPage.tsx` | "Coming soon" placeholder |
| `client/src/components/cases/CaseStudyCard.tsx` | One card |
| `client/src/components/cases/CaseStudyCardSkeleton.tsx` | Loading card |
| `client/src/components/cases/DeviceLegend.tsx` | Device colour legend |
| `client/src/components/ui/Pagination.tsx` | Reusable pagination |
| `client/src/api/caseStudies.ts`, `client/src/api/types.ts` | API client and types |
| `client/public/images/cases/` | Cover images: 1280×720, WebP or JPEG, under 200 KB each |

All styles go in the existing CSS files and use only tokens. Add new tokens for the device kind colours if the existing ones don't fit.

## Acceptance criteria

### Database and API

1. On an empty database, `npm run db:migrate` then `npm run db:seed` create the 4 tables with every constraint from the data model and add the 2 real cases with their characters and devices. Running both commands again changes nothing and doesn't fail.
2. Inserting a row that breaks a rule fails: a bad `status`, `difficulty` 4, a `name` over 80 characters, a duplicate `slug`, or a quantity of 0.
3. After `npm run db:seed:dev`, `GET /api/case-studies` returns 12 items, `total: 16`, `totalPages: 2`, ordered by `sort_order` then `id`, in the response shape above.
4. The draft case never appears in `items` or in `total`.
5. Each item's devices follow `position` and include `quantity`. A case without devices returns `devices: []`.
6. `?page=2&pageSize=5` returns items 6–10 with correct totals. `?page=99` returns `200` with `items: []` and correct totals.
7. `page=0`, `page=-1`, `page=abc`, `page=1.5`, `pageSize=0` and `pageSize=49` each return `400` with an `error` message.
8. With the database stopped, the endpoint returns `500` with the generic message, and the server logs the real error.
9. One request runs at most 3 SQL queries for any page size (checked by logging queries in development).

### Frontend

10. The nav shows **Case Studies** as active. Only the body scrolls and the header stays in place.
11. At 1440px wide the cards are in 3 columns, at 1024px in 2, and at 375px in 1, with no sideways scrolling.
12. Each card shows:
    - the cover image cropped to 16:9 with the domain pill
    - the location and time
    - the name, in 2 lines at most
    - the short description, in 3 lines at most
    - up to 4 device pills coloured by kind, with "×N" for quantities above 1, then "+N more" with a tooltip
13. A broken cover URL shows the letter fallback instead of a broken-image icon.
14. Clicking a card or pressing Enter on it opens `/case-studies/:slug` with "Coming soon". The back button returns to the same list page.
15. With the dev seed, page 1 shows 12 cards and page 2 shows 4. Next is disabled on page 2 and Previous on page 1.
16. Opening `/?page=2` directly shows page 2. Opening `/?page=abc` shows page 1, the URL becomes `/`, and Back doesn't return to `?page=abc`.
17. Changing page scrolls to the top and moves focus to the heading.
18. The loading, empty, page-past-the-end and error states look as in "States", and Try again repeats the request.
19. Clicking Next several times quickly ends on the right page, with no cards from an older request.
20. Cards and pagination can be used with the keyboard alone and show focus rings. A screen reader reads each card's name, location, description and devices once.
21. Both themes look correct.
22. `npm run build` and `npm run lint` pass, and no raw hex values appear outside `tokens.css`.

## Testing

- Add Vitest (approved) to `server` and `client`, with an `npm test` script in each and in the root `package.json`.
  - **Server:**
    - unit tests for query validation (AC 7)
    - integration tests against a test database for AC 3–6 and 9
  - **Client:** component tests for the `Pagination` page ranges and the `CaseStudyCard` device overflow (AC 12, 15).
- Layout, focus and theme checks (AC 10–13, 17, 20–21) are checked by hand in the browser.

## Decisions (2026-11-21)

- **Dependencies:** `react-router` and Vitest are approved. The tests listed under "Testing" are part of this feature.
- **Nav name:** "Learn" is renamed to **Case Studies**.
- **Card meta:** keep the domain pill, location and time.
- **Cover images:** the letter fallback for now. The seed still stores the planned image paths, so real images can be dropped in later without changing data.
