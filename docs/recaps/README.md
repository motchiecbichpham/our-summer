# Pin's recaps: authoring

How a lesson's recap goes from script to seed ([spec](../specs/ai-lesson-recap.md), scope 7 and BR-2). Nothing here is seeded until every review is done; the app shows only text recall for a lesson and language with no recap.

## Files

One folder per AI lesson, named by its slug, with one script and one narration file per language:

```text
docs/recaps/data-is-food/
  en.json   en.mp3
  fr.json   fr.mp3
  vi.json   vi.mp3
```

A language with no audio file is simply not seeded (FR-2: English is never a fallback). Audio can be `.mp3`, `.ogg`, `.m4a` or `.webm`, at most 1.5 MB.

`<lang>.json`:

```json
{
  "durationSeconds": 61.4,
  "stops": [21.0, 44.5],
  "cues": [{ "at": 0, "pose": "talk" }, { "at": 20.5, "pose": "think" }, { "at": 46, "pose": "point" }],
  "captions": [{ "start": 0, "end": 3.2, "text": "First line of the narration…" }],
  "reviewed": { "script": true, "voice": true, "nativeSpeaker": true }
}
```

- `durationSeconds`: the audio's length, 45 to 90 seconds (BR-4).
- `stops`: 2 increasing times inside the recap. Stop N asks the lesson's recall question N, so the narration should lead into that question just before its stop.
- `cues`: Pin's poses in time order: `talk`, `nod`, `point` or `think`.
- `captions`: the narration word for word (NFR-2), in order, with no overlap, no gap over 3 s, and at most 160 characters a line. The transcript is these lines joined, so there is no separate transcript text.
- `reviewed`: set each flag only once that review is done: `script` (a person read the script against the lesson's seeded hook, big idea, What ifs and recall), `voice` (a person listened to the AI narration), and `nativeSpeaker` for FR and VI.

## Steps

1. Draft the script with an AI tool from the lesson's seeded text (`server/db/seeds/042_ai-basics.sql`): hook, big idea, What ifs, and a lead-in to each of the 2 recall questions.
2. A person reviews it; a native speaker reviews the FR and VI text.
3. Generate the narration with an AI voice, review it, and time the captions, stops and cues against the audio.
4. Run `npm run recap:seed --prefix server -- <slug>`. It checks the content rules (`server/src/content/validateRecap.ts`) and the review flags, then writes `server/db/seeds/043_ai-recap-<slug>.sql` (safe to run twice). Commit the folder and the seed together.
5. `npm run db:seed`. `server/src/routes/aiRecap.integration.test.ts` checks every seeded recap against the same rules.
