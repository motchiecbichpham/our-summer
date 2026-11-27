# Design: create a Device Hub object with the design agent

Status: **implemented** (2026-11-27). Where the build differs from the text below:

- `hub_device_draft` has one more column, `failure` (`agent` | `run`): it tells a failure the admin can answer with a comment (the agent's `ok: false`, `hub-seed.mjs` problems, a slug another draft holds) from one only Retry fixes (a broken run, a restart).
- A draft carries `images` (the 6 SVG URLs of `GET /:id/images/:view`), and a confirmed draft whose seed file could not be written keeps the command in `error`. Confirm returns `{ slug, seedError }`.
- The tool guard runs as a `PreToolUse` hook as well as `canUseTool`, because a hook runs on every call. It also refuses `npm test`, `db:migrate`, and `hub-seed.mjs` unless it dry-runs into the scratch folder or prints `--json`.
- The shelf counts were 54 IoT and 27 lab when this was built, not 50 and 20. The test now counts them from the seed files.
- Discard deletes only design files git doesn't track, and none for a slug already on the Hub.

Background: [docs/ideas/ai-agent-gen.md](../../ideas/ai-agent-gen.md) (discussion of 2026-11-24). Builds on the `3d-object` agent (`.claude/agents/3d-object.md`) and the `figma-3d-object` skill.

## Intent

Today a new Device Hub object (an IoT device or a lab material) only appears when someone opens Claude Code, runs the `3d-object` agent, approves the preview in chat, and runs the seed. The owner runs the product alone and wants to do this from the app instead: describe the object on the Device Hub page, watch the agent design it, comment until it looks right, then confirm, and the object is on the shelf.

The owner is the only user of this feature, the app runs on their own Mac, and the agent runs on their own Claude Code login (no API key).

## Goals

- An admin can start a design from the Device Hub page with three inputs: kind (IoT device or lab material), name, and a short description.
- The admin sees live progress while the agent works, then the design in 3D (360°) with its catalogue text, and can comment on it as many times as needed. Each comment starts a new design round in the same agent session, so the agent remembers earlier rounds.
- Nothing reaches `hub_device` until the admin presses Confirm. Confirm inserts the row through the API (no `npm run db:seed`) and writes the seed file into the repo, so a fresh database still gets the object.
- The agent runs on the owner's Claude Code subscription login. It never uses an API key.

## Non-goals

- Running the agent on a production server, or for anyone but the owner. (The Agent SDK terms don't allow offering the claude.ai login to other users. Once anyone else needs this, switch to an API key and a worker; see "Later".)
- Editing or redesigning an object that is already on the Hub.
- Generating case studies or experiments (dropped in the 2026-11-24 discussion).
- Figma (dropped 2026-11-24).
- Committing to git. Confirm leaves the new files in the working tree, as the `3d-object` agent does today.

## Anti-goals (a failure even if it works)

- A row appears in `hub_device` without the admin pressing Confirm.
- A design run is billed to an API key because one happened to be in the environment.
- The agent invents an object, a pinout or a category to fill the form (CLAUDE.md "never add filler"; agent "real objects only", "real pinouts only").
- The agent writes outside the folders it needs, runs `db:seed`, or touches git.
- After Confirm, `npm test` fails.

## Approaches considered

| | How the backend runs the agent | Trade-off |
|---|---|---|
| **A. Agent SDK in the server process, state in the DB (chosen)** | `@anthropic-ai/claude-agent-sdk` `query()` runs in the background from the route. The draft row holds the state, and comments resume the same session. | Fewest parts. Tools and folders can be limited, and progress events come straight from the SDK. A job that is running when the server restarts is lost, and the draft shows "failed" with a Retry button. |
| B. `claude -p --output-format json --resume <id>` subprocess | Same flow, with the CLI started as a child process. | No new dependency, but you parse the CLI output yourself, manage processes, and get coarser progress and tool limits. |
| C. Job table and a separate worker (`npm run hub-agent`) | The route only queues the job, and a worker process runs it. | Survives restarts and could later serve production. It's one more process and more code, which isn't worth it for one local user. |

The owner chose A on 2026-11-27. The draft table is the same one C would need, so moving to C later means only moving the runner into a worker.

Progress is sent with **Server-Sent Events** (the owner's call, 2026-11-27). The DB stays the source of truth, and the stream only carries notifications, so a reload or a dropped connection loses nothing.

## The flow

```text
Device Hub page ──[Create]──> popup: kind · name · short description ──[Submit]
   │
   ▼ POST /api/admin/hub-drafts                       → draft row, status "designing"
Draft page /device-hub/drafts/:id
   │  GET …/:id/events (SSE): snapshot, progress…, ready | failed
   ▼
status "ready": 3D preview (360°) + catalogue text + assumptions + comment box
   ├─[Send comment]  POST …/:id/feedback  → "designing", same session resumed with "rejected: <comment>"
   ├─[Confirm]       POST …/:id/confirm   → insert hub_device + write seed file → status "confirmed" → /device-hub/<slug>
   └─[Discard]       DELETE …/:id         → status "discarded", the draft's design files removed
```

## Parts

### 1. Data: `hub_device_draft` (migration `022_hub_device_draft.sql`)

The migration must be safe to run twice, like the others.

| Column | Notes |
|---|---|
| `id` | `uuid` primary key (`gen_random_uuid()`) |
| `shelf` | `'iot' \| 'lab'`, from the popup |
| `request_name` | 1 to 60 characters, as typed |
| `request_description` | 1 to 500 characters, as typed |
| `status` | `designing`, `ready`, `failed`, `confirmed`, `discarded` |
| `session_id` | the Agent SDK session, used to resume. Null until the first message arrives |
| `slug` | set by the agent's first result. Unique among drafts that are not `discarded` |
| `result` | `jsonb`, the latest design (below). Null until the first `ready` |
| `error` | text shown when `failed` |
| `rounds` | `jsonb` array of `{ comment, at }`, the comment history |
| `created_by` | `app_user.id` |
| `created_at`, `updated_at` | with the existing `set_updated_at` trigger |

`result` holds the exact payload Confirm will insert: `{ slug, shelf, category, name, role, modelledOn, model, translations, assumptions[], sim: { archetype, pins[], behaviour[], source } | null }`. Here `model` includes `markers` and `sim`, as in the rows `hub-seed.mjs` writes today.

### 2. The agent runner (`server/src/hubAgent/`)

- **Dependency:** add `@anthropic-ai/claude-agent-sdk` to `server/`. Check option names (`resume`, `allowedTools`, `canUseTool`, `env`, `cwd`, settings sources, abort) against the SDK's TypeScript reference when building. Don't guess them.
- **Auth:** pass the SDK an `env` copied from `process.env` with `ANTHROPIC_API_KEY`, `ANTHROPIC_AUTH_TOKEN` and `ANTHROPIC_BASE_URL` removed, so it always falls back to the Claude Code login. If the login is missing or expired, the draft fails with "Claude Code is not logged in: run `claude` in a terminal and sign in." (anti-goal 2).
- **Working directory:** the repo root. Project settings are loaded so the agent sees `CLAUDE.md`, the `figma-3d-object` skill and `.claude/agents/3d-object.md`.
- **Prompt:** "Run the `3d-object` agent in backend mode" plus the draft's kind, name and description, quoted as data. The instructions for that mode live in a new **"Backend mode"** section of `.claude/agents/3d-object.md`, so the agent's rules stay in one file:
  - Do sections 1 and 2 as today: sim file, spec, render, marker review, meta, and the `hub-seed.mjs` dry run to the scratch folder.
  - Don't ask for approval. Instead, end the round with a fenced JSON block: `{ "ok": true, "slug", "assumptions": [...] }`, or `{ "ok": false, "reason" }` when the request is not a real object, is too vague, the slug already exists, or no existing category fits.
  - On a message `rejected: <comment>`, apply section 4 and end with the same block.
  - Never generate the seed into `server/db/seeds/`, never run `db:seed`, `npm test` or git, and never edit tests.
- **Tools:** Read, Write, Edit, Glob, Grep, Bash, WebFetch, WebSearch, Skill. No AskUserQuestion. A `canUseTool` check refuses:
  - writes outside `docs/3d-objects/` and the draft's scratch folder (`<os tmpdir>/our-summer-hub/<draft id>/`);
  - any Bash command that contains `db:seed`, `git `, `psql` writes, or `rm -rf`.
  - Read-only `psql` (`docker exec our-summer-db psql … -Atc "select …"`) and `node .claude/skills/figma-3d-object/scripts/*.mjs` are allowed.
- **Turning the result into a row:** the backend never trusts the model JSON the agent writes. After an `ok` round it runs `hub-seed.mjs` itself, with a new `--json` flag that prints the row (the same checks, no file written), and stores that output in `result`. `hub-seed.mjs` is then the only code that builds a row, for chat and backend alike. If the script reports problems, the round fails with its message, and the admin's next comment can fix it.
- **One run at a time:** while a draft is `designing`, a new create, comment or retry returns `409` ("A design is already running"). There is no queue.
- **Restart:** on server start, drafts still in `designing` become `failed` with "The server restarted during the design". **Retry** resumes the session with "continue".
- **Progress events:** the runner maps SDK messages to steps: `researching` (WebFetch or WebSearch), `modelling` (writes to `<slug>.mjs` or `.sim.json`), `rendering` (`render.mjs`), `checking` (marker review, `hub-seed.mjs`), plus a short detail line taken from the tool input (a URL or a file name). It emits them on an in-memory emitter keyed by draft id. Steps are not stored.

### 3. API (`/api/admin/hub-drafts`, behind `requireAdmin`)

Input is validated at the route, in `routes/hubDraftInput.ts`. The logic lives in `server/src/hubAgent/`, and route handlers stay thin, as CLAUDE.md requires.

| Route | Does | Errors |
|---|---|---|
| `POST /` `{ shelf, name, description }` | creates a draft, starts the run, returns `201 { id }` | 400 for bad input, 409 if a run is going |
| `GET /` | the admin's open drafts (`designing`, `ready`, `failed`), newest first | |
| `GET /:id` | the draft, with `result` and `rounds` | 404 |
| `GET /:id/events` | SSE: `snapshot` (the draft) first, then `progress { step, detail }`, then `ready` or `failed` with the new snapshot. A comment heartbeat every 15 s. Closes after `ready` or `failed` | 404 |
| `POST /:id/feedback` `{ comment }` (1 to 1000 characters) | appends to `rounds`, sets `designing`, resumes the session with `rejected: <comment>` | 409 unless `ready` |
| `POST /:id/retry` | resumes with "continue" | 409 unless `failed` |
| `POST /:id/confirm` | see below; returns `{ slug }` | 409 unless `ready`; 409 if the slug is now taken; 400 with `problems` if validation fails |
| `DELETE /:id` | sets `discarded` and removes `docs/3d-objects/<slug>.{mjs,sim.json,meta.json}` | 409 if `confirmed` or `designing` |
| `GET /:id/images/:view` | the 6 SVG views drawn from `result.model` by `hub/render.ts`, as for Hub objects | 404 |

The API ignores the admin router's `415` rule for the SSE `GET`, which is fine because that rule covers only `POST` and `PUT`.

**Confirm**, in one transaction:
1. Check the slug is free in `hub_device`, the category exists on the shelf, and the content rules in `content/validate.ts` pass on the new row.
2. Insert into `hub_device` with `sort_order` after the shelf's last item, as `hub-seed.mjs` does.
3. Set the draft to `confirmed`.

After the commit, write `server/db/seeds/014_hub-<slug>.sql` by running `hub-seed.mjs` in its normal mode. If writing the file fails, the row stays and the draft page shows the command to run by hand.

### 4. Client

- **Device Hub page:** for admins only, a **Create** button next to the tabs. Above the tabs, a small "Drafts in progress" list from `GET /` that links to each draft.
- **Popup** (dialog, focus trapped, closes on Esc):
  - kind: a radio with "IoT device" or "Lab material", preselected from the current tab;
  - name: required, 60 characters at most;
  - short description: required, 500 characters at most, with a hint to name the exact part or brand (e.g. "DHT22 on a breakout board");
  - **Submit**, then go to the draft page.
- **Draft page** `/device-hub/drafts/:id` (admins only):
  - **Designing:** the step list with the current step and its detail line. Opens an `EventSource` on `…/events` and closes it on `ready`, `failed` or unmount.
  - **Ready:**
    - the 3D preview with `HubStage`, the component the detailed device page uses, given `result.model`; three.js stays in the lazy chunk;
    - catalogue text: EN, FR and VI name, role and modelled-on, plus the category;
    - for IoT, the sim summary: archetype, pins, behaviour and source link;
    - assumptions, with `unverified` facts highlighted;
    - comment history;
    - a comment box with **Send comment**, plus **Confirm and add to the Hub** and **Discard**.
  - **Failed:** the error, with **Retry**, and a comment box when the failure was the agent's `ok: false` (e.g. "too vague: which sensor?"), so the admin can answer.
- **Text:** all interface text goes through `messages.ts` in `en`, `fr` and `vi`. Step names are i18n keys, and the detail line is shown as is.
- **Types:** `HubDraft`, `HubDraftResult`, `HubDraftStatus` and `HubDraftEvent` go in `server/src/types/hubDraft.ts`, mirrored in `client/src/api/types.ts`, with a line each in `types.contract.test.ts`.
- **Styling:** BEM classes in `hub.css`, tokens only.

### 5. Tests

- **Server:**
  - input parsing (unit);
  - draft routes with the runner replaced by a fake that emits scripted events and results (integration): create, the 409 while running, SSE snapshot then ready, feedback round, confirm inserts the row and sets the sort order, a taken slug, and discard;
  - the restart sweep;
  - the `env` scrubbing (unit).
- **Seeds and tests stay true:** `deviceHub.integration.test.ts` pins the shelf counts (50 IoT, 20 lab). Confirm adds a seed file, so change those assertions to count the `hub_device` rows each shelf has in the seeds, rather than a fixed number (anti-goal 5).
- **Client:** the popup's validation and the draft page's states, with a mocked `EventSource`.
- **No test calls the real agent.**

## Calls made by Claude (check these)

- The agent picks the category from the shelf's existing ones. The popup doesn't ask for it, and the draft page shows the agent's pick.
- One design run at a time, with no queue.
- A server restart fails the running draft, and Retry resumes it.
- `hub-seed.mjs --json` builds the row, so there is one source for both the chat flow and the backend.
- The shelf-count test changes from fixed numbers to counts from the seeds.
- Discard deletes the draft's uncommitted design files.
- Description limit 500 characters, comment limit 1000.

## Later (not in this work)

- Admins other than the owner, or the app on production: switch to an API key, move the runner into a worker (approach C), and add a per-day run limit.
- Redesigning an existing Hub object from its detail page.
