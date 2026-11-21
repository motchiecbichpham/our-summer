# Feature spec: Search and filters on the case study list

Status: **built 2026-11-21**

Builds on:
- [Case study list spec](case-study-list.md): the grid, cards, pagination and `GET /api/case-studies`.
- [Home page spec](home-page.md): languages (R5).
- [Case study data model](../data-model/case-study.md): `age_group`, `difficulty`, the device catalogue, and the planned `case_study_translation` table.

## Goal

Students can narrow the case study list to what interests them. They can type a word ("water", "Siberia", "pump") and pick filters for age group, difficulty and device. The list, the count and the pagination update together. The URL keeps the search, so a teacher can share "all beginner cases that use a soil moisture sensor" as a link.

## Out of scope

- Filters by type of solution (`domain`), region or country, and student-chosen sorting.
- A search in the header. It was removed on 2026-11-21 (home page R4); this list search is the only search.
- Search across lessons, guides or the Device Lab.
- Typo tolerance, relevance ranking and full-text search (`tsvector`). With a few dozen cases, a simple "contains" match is enough. We can switch later without changing the API.
- Counts next to each filter option, e.g. "Beginner (4)".
- Saved searches.
- Building the content-translation tables. This spec makes search ready for them (see "Search language").

## Page layout

```text
┌ header (fixed) ─────────────────────────────────────────────────────────────┐
├─────────────────────────────────────────────────────────────────────────────┤
│  CASE STUDIES                                                               │
│                                                                             │
│  [🔍 Search case studies…                ×] [Age group ▾] [Difficulty ▾] [Device ▾] │
│                                                                             │
│  (Beginner ×) (Soil moisture sensor ×)   Clear all                          │
│  4 case studies                                                             │
│                                                                             │
│  ┌ card ────┐  ┌ card ────┐  ┌ card ────┐                                   │
│  └──────────┘  └──────────┘  └──────────┘                                   │
│                                                                             │
│  [← Previous] 1 [2] [Next →]                       Showing 1–4 of 4         │
└─────────────────────────────────────────────────────────────────────────────┘
```

- **Toolbar:** sits between the heading and the grid, inside the same 1200px container.
  - The search field and the three filter buttons share one row (updated 2026-11-21).
  - The filter buttons sit on the right. The search field fills the rest of the row and is the same height (38px).
  - Filter menus open towards the left, so they stay inside the page.
  - If the row is too narrow, the filter buttons wrap onto a new line.
- **Active filter chips:** one removable chip per chosen value, then **Clear all**. The row is hidden when nothing is chosen. **Clear all** clears the filters only; the search has its own × button.
- **Result count:** "4 case studies" (or "1 case study"). It is an `aria-live="polite"` region, so screen readers hear the new count after each change.

### Search field

- **What it has:**
  - A text input with a search icon and the placeholder "Search case studies…".
  - A × button to clear it, shown only when there is text.
  - `type="search"`. A hidden label, "Search case studies", is read by screen readers.
- **Matching:** a case matches when the text appears in any of these fields:
  - its name
  - its short description
  - its location
  - the name of any of its devices
- **Case and accents don't matter.** "PUMP" finds "pump". "nuoc" finds "nước", and "ete" finds "été". This matters for Vietnamese and French students, who often type without diacritics.
- **When it runs:**
  - The search starts 300ms after the student stops typing, or straight away on Enter.
  - Spaces at the start and end are ignored, and an empty field means no search.
  - The text can be at most 100 characters (`maxLength`).

### Search language

Case content will be provided in each interface language (EN, FR, VI). The search follows the language the student picked:

- The client sends the current language as `lang` with every list request.
- The search matches the text in `lang`, falling back to English for any field that has no translation (built 2026-11-21, see [translations](../data-model/translations.md)). So the student searches the same text they see on the cards.
- The list itself (names, descriptions, locations, device names) and `GET /api/devices?lang=` are returned in that language too.
- Switching language re-runs the current search in the new language, keeping the same URL.

### Filter buttons

Each button opens a small menu of checkboxes. It works like the language menu:
- the quiet `control` style
- a disclosure button (`aria-expanded`, `aria-controls`) over a group of checkboxes, not a `role="menu"`, since checkboxes aren't menu items
- closes with Esc (focus returns to the button) or a click outside

| Filter | Options | Source |
| ------ | ------- | ------ |
| **Age group** | Primary, Secondary, High school | Fixed list from `age_group` |
| **Difficulty** | Beginner, Intermediate, Advanced | `difficulty` 1–3 |
| **Device** | Every device used by at least one published case, A–Z, each with its kind colour dot | New `GET /api/devices` |

- **Combining choices:**
  - **Within one filter**, several options mean "any of them". For example, Beginner + Intermediate shows both levels.
  - **Across filters**, all must match. For example, Beginner + Soil moisture sensor shows only beginner cases that use that sensor.
  - **Several devices** show cases that use **any** of them.
- **Button label:** when options are chosen, the button shows how many, e.g. "Difficulty · 2", and uses the active style (ink border).
- Choosing an option updates the list straight away. The menu stays open so the student can tick several.

### Changing page with filters

- Any change to the search or the filters goes back to page 1.
- Pagination links keep the search and filters (`/?q=water&difficulty=1&page=2`).
- On a page change the body still scrolls to the top and the heading gets focus. Typing in the search field does **not** move focus.

### States

| State | What the student sees |
| ----- | --------------------- |
| Loading (search, filter or page change) | The current cards stay visible but faded (`opacity` 0.5, `aria-busy`), so the page doesn't jump. The first load still shows skeletons |
| No matches | "No case studies match your search." with a **Clear search and filters** button |
| Error | The existing warn callout with **Try again** |

### Small screens (under 640px)

- The search field takes the full width.
- The three filter buttons are replaced by one **Filters** button, which reads "Filters · 3" when 3 options are chosen.
- It opens a panel below the toolbar with the three groups of checkboxes stacked, plus **Done** and **Clear all**.

## URL

All of the state lives in the URL, so reload, Back and shared links work.

| Param | Example | Meaning |
| ----- | ------- | ------- |
| `q` | `q=water` | Search text |
| `age` | `age=secondary` | Comma-separated |
| `difficulty` | `difficulty=1,2` | Comma-separated |
| `device` | `device=water-pump,relay` | Device slugs, comma-separated |
| `page` | `page=2` | As before; left out on page 1 |

- **History:**
  - Ticking a filter or removing a chip adds a history entry, so Back undoes it.
  - Typing in the search field replaces the entry, so Back doesn't go letter by letter.
- **Bad values:**
  - Unknown values (`age=adult`, `difficulty=7`) are dropped, and the URL is fixed without adding a history entry, as with an invalid `page`.
  - Unknown device slugs stay in the URL. The API simply matches nothing for them.
- **Order:** params are always written in the order of the table above, so the same search always gives the same URL.
- **Language:** the language is not in the URL. A shared link opens in the reader's own language.

## API

### `GET /api/case-studies` (extended)

New optional query parameters, on top of `page` and `pageSize`:

| Name | Type | Rules |
| ---- | ---- | ----- |
| `q` | string | Trimmed. Up to 100 characters, or `400`. Empty means no search |
| `age` | comma list | Each value must be `primary`, `secondary` or `high_school`, or `400` |
| `difficulty` | comma list | Each value must be 1, 2 or 3, or `400` |
| `device` | comma list | Device slugs (lowercase letters, digits, `-`). Unknown slugs match nothing, with no error |
| `lang` | `en`, `fr` or `vi` | Default `en`. Any other value returns `400`. It sets the search language (see "Search language") |

- The client drops bad values before calling, so a `400` only happens for hand-made requests.
- **Response:** the shape is unchanged. `total` and `totalPages` count only matching cases.
- **Search:** `unaccent(field) ilike '%' || unaccent($n) || '%'` on `name`, `short_description` and `location_name`, plus an `exists` subquery on the names of the case's devices.
  - `%`, `_` and `\` in the text are escaped, so "100%" matches only the literal text.
  - The text is always a query parameter, never part of the SQL string.
- **Filters:**
  - `age_group = any($n)`
  - `difficulty = any($n)`
  - `exists (… device.slug = any($n))`
- **Query count:** the count query and the page query share one `where` builder, so they can never disagree. A request still runs **at most 3 queries**.
- **Index:** none needed yet, since the table is small. Revisit at a few thousand cases (a `pg_trgm` index).

### `GET /api/devices` (new)

The device catalogue for the Device filter, and later the Device Lab.

```json
{ "items": [ { "slug": "water-pump", "name": "Water pump", "kind": "actuator" } ] }
```

- Returns only devices used by at least one published case, ordered by `name`.
- One query, with no pagination. The catalogue stays small.
- A database failure returns `500` with `{ "error": "Could not load devices" }`.
- If this request fails, the page still works and the Device button is hidden.

### Database

- **New migration `server/db/migrations/002_unaccent.sql`:** `create extension if not exists unaccent;`. The extension ships with Postgres, including our Docker image.
- **`server/db/seeds/dev_002_filler_cases.sql`:**
  - vary `age_group` and `difficulty` across the filler cases
  - vary their devices
  - give one case accented text (e.g. a location "Hà Giang, Vietnam")

  That way every filter and the accent rule have something to find.

### Server files

| File | Change |
| ---- | ------ |
| `server/src/routes/caseStudyFilters.ts` | New. `parseCaseStudyFilters(query)` validates `q`, `lang` and the lists, like `parsePagination` |
| `server/src/routes/caseStudies.ts` | Uses both parsers and passes the filters on |
| `server/src/db/caseStudies.ts` | `listPublishedCaseStudies(filters, page, pageSize)` with a shared `where` builder |
| `server/src/routes/devices.ts`, `server/src/db/devices.ts` | New endpoint and query |
| `server/src/types/caseStudy.ts`, `client/src/api/types.ts` | `CaseStudyFilters` and `DeviceOption` types, kept in sync |

## Frontend implementation

| File | What it is |
| ---- | ---------- |
| `client/src/lib/caseStudyQuery.ts` | Reads and writes the URL params (`parseListQuery`, `toSearchParams`) and drops bad values. Pure and unit-tested |
| `client/src/components/cases/CaseStudyToolbar.tsx` | Search field, filter buttons, chips, Clear all and result count |
| `client/src/components/ui/FilterMenu.tsx` | Reusable button with a checkbox menu |
| `client/src/components/ui/SearchField.tsx` | Reusable input with an icon and a clear button |
| `client/src/api/caseStudies.ts` | `fetchCaseStudies` takes the filters and `lang`. New `fetchDevices` |
| `client/src/pages/HomePage.tsx` | Reads the query from the URL and passes it to the toolbar and the request |

- **i18n:** every new label goes into `messages.ts` with `en`, `fr` and `vi`. That includes:
  - filter names and the new `ageGroup.*` and `difficulty.*` option keys
  - "Clear all"
  - the result count, as singular and plural keys with a `{count}` placeholder
  - the empty state
- **Styling:** tokens only. Chips use the existing `Pill` component with a × button.
- **No new dependencies.**

## Acceptance criteria

### API

1. `?q=pump` returns only cases whose name, description, location or a device name contains "pump". `?q=PUMP` gives the same result.
2. Accents are ignored. `?q=ha giang` finds the "Hà Giang" dev case.
3. `?q=100%25` (the text "100%") matches only the literal "100%", not every case.
4. `?difficulty=1,2` returns cases of either level. `?age=secondary&difficulty=1` returns only cases that are both.
5. `?device=water-pump,relay` returns cases that use either device. An unknown slug returns `200` with `items: []`.
6. `total` and `totalPages` count only matching cases, and pages stay ordered by `sort_order` then `id`.
7. Each of these returns `400` with an `error` message:
   - `q` over 100 characters
   - `age=adult`
   - `difficulty=4`
   - `lang=de`
8. `lang=fr` and `lang=vi` search the translated text, with English where a field isn't translated.
9. Draft cases never match, whatever the search.
10. Each request still runs at most 3 SQL queries.
11. `GET /api/devices` lists only devices used by published cases, in A–Z order.

### Frontend

12. Typing "water" shows the matching cases about 300ms after the last key. The count and pagination update, and the URL becomes `/?q=water`.
13. Ticking Beginner and then Soil moisture sensor narrows the list. The buttons read "Difficulty · 1" and "Device · 1", and two chips appear.
14. Removing a chip or pressing Clear all updates the list and the URL straight away.
15. Back undoes the last filter change. It doesn't step back through each typed letter.
16. Shared links work:
    - `/?q=heat&difficulty=1` shows the same results, with the field and filters filled in.
    - `/?difficulty=7` shows the full list, and the bad param is removed from the URL.
17. Any search or filter change goes back to page 1, and the page links keep the filters.
18. When nothing matches, the empty message shows. **Clear search and filters** brings back the full list.
19. While new results load, the old cards stay faded and the layout doesn't jump. Typing quickly never shows results for older text.
20. Switching the language re-runs the search with the new `lang`, and the URL doesn't change.
21. At 375px wide, the Filters button opens the stacked panel, with no sideways scrolling.
22. Everything works with the keyboard alone. Menus close with Esc and return focus to their button. Screen readers hear the new result count.
23. All new text appears in EN, FR and VI, and looks right in both themes.
24. `npm test`, `npm run build` and `npm run lint` pass. No raw hex values appear outside `tokens.css`.

## Testing

- **Server unit tests:** `parseCaseStudyFilters` (AC 7) and the `%`/`_` escaping (AC 3).
- **Server integration tests:** AC 1, 2, 4–6 and 8–11, against the test database.
- **Client unit tests:** `caseStudyQuery`. Round trips, dropping bad values, and the fixed param order (AC 16–17).
- **Client component tests:** `FilterMenu` and `FilterOptions` labels, counts and ticked boxes, rendered with `react-dom/server` (no DOM test library, so no new dependency). Toggling is checked in the browser.
- **By hand in the browser:** AC 12–15 and 18–23.

## Decisions (2026-11-21)

1. **Filters:** Age group, Difficulty and Device. No Type (domain) filter.
2. **Combining:** options within one filter mean "any of them". Different filters must all match.
3. **Search language:** case content will be provided in each language. Search follows the student's language through `lang`, ignores accents, and uses English until translations exist.
4. **Header ⌘K dialog:** not part of this feature. Later removed from the header entirely (2026-11-21).
5. **Mobile:** one Filters button that opens a panel.
