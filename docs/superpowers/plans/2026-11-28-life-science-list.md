# Life Science list Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a Life Science tab (second in the nav, after Home) listing 4 real life-science courses with flat 2D covers, in EN, FR and VI.

**Architecture:** Mirrors the Chemistry Lab list without search or filters. One new table `life_science_course` (translations and lessons in `jsonb`, cover on the row), `GET /api/life-science-courses` and `/:slug/images/cover`, and a client page built from the shared `usePagedList` and `ListResults`.

**Tech Stack:** Express 5 + pg (server, `nodenext`), React + react-router (client), Vitest, plain CSS with tokens.

**Spec:** `docs/specs/life-science-list.md`

## Global Constraints

- Topics exactly: `plants`, `animals`, `human_body`, `ecosystems_life_cycles`. Age groups `primary`, `secondary`, `high_school`.
- Name 1–80, short description 1–240, difficulty 1–3, minutes > 0, at least 1 lesson (lesson title 1–120).
- Page size default 12, max 48. Order `created_at, id`. Only `status = 'published'`.
- Nav order: home, life, cases, lab, hub, practice, achievements, guides. `nav.life` = "Life Science" / "Sciences de la vie" / "Khoa học sự sống".
- Copy: empty "No courses yet. Check back soon!", error "We couldn't load the courses.", 500 body `{ "error": "Could not load courses" }`.
- No fake content: only the 4 courses from `docs/life-science/`. Every SQL file safe to run twice.
- `server/db/` is gitignored: the migration and seed are written there locally and copied into `docs/life-science/sql/` for the record (not run from there).
- Covers: hand-drawn SVG in the Chemistry Lab cover style (`docs/life-science/covers/draw.py`), stored as `image/svg+xml`. (Changed after user review: the pipeline's look didn't match the app.)

## Review Focus

- A cover that fails to load: the card shows the alt text, not just a letter (spec E-4). Test in Task 4.
- `?page=99` past the end: the client replaces it with the last page (spec E-1), not the "past end" message. Test in Task 4.
- A VI translation missing one field: that field falls back to English, the others stay VI. Test in Task 3.
- A draft course: neither listed, counted, nor its cover served. Test in Task 3.
- The nav reorder: the StartPage test that pins `mainNavItems[1]` to `cases` is updated to `life`. Task 4.

---

### Task 1: Course content (real, reviewed)

**Files:**
- Create: `docs/life-science/001-how-a-seed-grows.md`, `002-where-animals-live.md`, `003-how-your-heart-pumps.md`, `004-caterpillar-to-butterfly.md`
- Create: `docs/data-model/life-science-course.md`

Each content file has: slug, topic, age group, difficulty, minutes, name, short description, cover alt, 3–4 lesson titles, each in EN, FR and VI. Facts must be accurate for ages 6–10 (e.g. a heart has 4 chambers; butterfly stages egg, larva, pupa, adult).

- [ ] Write the 4 files and the data-model doc (columns below, in Task 3).
- [ ] Commit: `docs: add the 4 Life Science starter courses`

### Task 2: Covers

**Files:**
- Create: `docs/life-science/covers/<slug>.mjs` (scene spec, `views: [{ label: 'Front', yaw: 0, pitch: 0 }]`)
- Create: `docs/life-science/covers/<slug>.svg` (the rendered front view)

- [ ] For each course, write a scene spec following `.claude/skills/figma-3d-object/spec.md`, showing the scene from spec §4 "Card cover".
- [ ] Render: `node .claude/skills/figma-3d-object/scripts/render.mjs docs/life-science/covers/<slug>.mjs <scratchpad>/<slug>`; screenshot with Playwright chromium; check that it reads as flat 2D and tells the story.
- [ ] Copy the front SVG to `docs/life-science/covers/<slug>.svg`; show the 4 to the user.
- [ ] Commit: `docs: add the Life Science covers`

### Task 3: Server — table, seed, query, routes

**Files:**
- Create: `server/db/migrations/024_life_science.sql` (next free number), `server/db/seeds/024_life-science-courses.sql` (local, gitignored; copies in `docs/life-science/sql/`)
- Create: `server/src/types/lifeScience.ts`, `server/src/db/lifeScience.ts`, `server/src/routes/lifeScience.ts`
- Modify: `server/src/db/images.ts` (add `lifeScienceCoverUrl`, `getLifeScienceCover`), `server/src/app.ts` (mount `/api/life-science-courses`)
- Test: `server/src/routes/lifeScience.test.ts` (mocked db), `server/src/db/lifeScience.integration.test.ts`

**Interfaces:**
- Produces: `type LifeScienceTopic = 'plants' | 'animals' | 'human_body' | 'ecosystems_life_cycles'`, `LIFE_SCIENCE_TOPICS` (readonly array), `type LifeScienceCourseSummary = { id; slug; name; shortDescription; coverImage: { url; alt }; topic: LifeScienceTopic; ageGroup: AgeGroup; difficulty; estimatedMinutes; lessonCount }`.
- Produces: `listPublishedCourses(lang: ContentLang, page: number, pageSize: number): Promise<Paginated<LifeScienceCourseSummary>>` (2 queries: count, page).
- Produces: `lifeScienceCoverUrl(slug, sha256)` → `/api/life-science-courses/<slug>/images/cover?v=<12 hex>`.

Table `life_science_course`: `id` identity, `slug` unique (SLUG check), `name`, `short_description`, `cover_image_alt`, `topic`, `age_group`, `difficulty`, `estimated_minutes`, `lessons jsonb not null` (array of `{ title, translations }`, `jsonb_array_length ≥ 1`), `translations jsonb not null default '{}'`, `status` (`draft`/`published`), the 3 cover columns as in `images.md`, `created_at`, `updated_at` (+ trigger), index `(status, created_at, id)`. `create table if not exists`, constraints inline.

- [ ] **Write failing route tests (no db):** 400 for `page=0`, `pageSize=0`, `pageSize=49`, `lang=de`; 200 passes `('vi', 2, 12)` to `listPublishedCourses` for `?lang=vi&page=2`; 500 body `{ error: 'Could not load courses' }` when it throws; cover 404 for `Bad_Slug` and when `getLifeScienceCover` returns null.
- [ ] Run `npm test --prefix server -- lifeScience` → FAIL (module missing).
- [ ] Implement types, db module, images helpers, router, mount. Route reuses `parsePagination`, `parseLang`, `SLUG`, `sendImage`.
- [ ] Run → PASS.
- [ ] **Integration test** (skipped without `TEST_DATABASE_URL`): the 4 seeded slugs in order `how-a-seed-grows, where-animals-live, how-your-heart-pumps, caterpillar-to-butterfly`, `total 4`, `lessonCount` = seeded lesson count; `lang=vi` names differ from EN; after `translations = translations #- '{vi,name}'` the VI list shows the EN name for that course and VI for its description; a draft course is not listed, not counted, and its cover 404s; each cover URL returns `image/svg+xml`; `pageSize=1&page=99` returns `items: []` and `totalPages: 4`.
- [ ] Verify the migration and seed against a scratch Postgres (run each twice).
- [ ] Commit: `feat(server): add the Life Science courses API`

### Task 4: Client — tab, page, card

**Files:**
- Modify: `client/src/api/types.ts`, `client/src/api/types.contract.test.ts`
- Create: `client/src/api/lifeScience.ts` (`fetchCourses({ page, pageSize, lang, signal })`)
- Create: `client/src/components/life/CourseCard.tsx`, `CourseCard.test.tsx`, `lifeDisplay.ts`, `index.ts`
- Create: `client/src/pages/LifeSciencePage.tsx`, `client/src/pages/LifeSciencePage.test.tsx`
- Modify: `client/src/App.tsx` (routes `/life-science`, `/life-science/:slug` → "Coming soon"), `components/layout/navItems.ts`, `components/ui/Icon.tsx` (add `leaf`), `i18n/messages.ts` (en, fr, vi), `pages/StartPage.test.tsx`, a CSS file for the alt-text fallback

**Interfaces:**
- Consumes: `LifeScienceCourseSummary`, `LifeScienceTopic` from Task 3 (mirrored).
- Produces: `LIFE_PATH = '/life-science'`, `CourseCard({ course })`, `topics: Record<LifeScienceTopic, { labelKey; tone }>`.

Message keys: `nav.life`, `life.title` ("Life Science"), `life.heading` ("Discover how plants, animals and you work."), `life.loading`, `life.count_one`/`_other` ("{count} course(s)"), `life.empty`, `life.errorBody`, `life.noMatches`, `life.lessons_one`/`_other`, `lifeTopic.<4 topics>`.

- [ ] **Write failing tests:** `CourseCard` shows the topic label, name, "Primary", "★☆☆" with an accessible "Beginner", "20 min", "4 lessons" / "1 lesson", and `href="/life-science/<slug>"`. `StartPage.test`: `mainNavItems[1]` is `{ id: 'life', to: '/life-science' }`. `LifeSciencePage` past-end helper `lastPageRedirect(state, page)` returns the last page when `total > 0` and items are empty.
- [ ] Run `npm test --prefix client` → FAIL.
- [ ] Implement. Cover failure shows `<div class="case-card__fallback case-card__fallback--alt">{alt}</div>`. The page uses `createListQueryCodec('none')` and `usePagedList`; the count line is `role="status"`.
- [ ] Run → PASS, and `npm run build --prefix client`, `npm run lint`.
- [ ] Commit: `feat(client): add the Life Science tab`

### Task 5: Docs and final check

- [ ] Update `docs/specs/home-page.md`'s nav list (add Life Science second); set the spec status to built.
- [ ] Run `npm test`, then run the app with a local database and screenshot `/life-science` in EN and VI.
- [ ] Commit and push to `claude/serene-albattani-4of713`.
