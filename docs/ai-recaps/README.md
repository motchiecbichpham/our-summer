# Pin's recap scripts

The authoring step for [Pin's recap](../specs/ai-lesson-recap.md) (spec section 2, item 7, and BR-2). There is one file per AI Basics lesson, `<lesson-slug>.json`, with Pin's narration in EN, FR and VI.

A recap reaches students only after these steps. Until then the lesson shows text recall only (FR-2).

1. **Draft.** An AI tool drafts the script from the lesson's seeded hook, big idea, What ifs and recall questions (`server/db/seeds/042_ai-basics.sql`). Every script here started as such a draft.
2. **Review the script.** A person checks it against the lesson. A native speaker checks the FR and VI text. When it's approved, set `review.script` for that language to who reviewed it and when, e.g. `"Lan Nguyen, 2026-12-10"`.
3. **Voice it.** Run `npm run recap -- voice <slug> [en|fr|vi]` in `server/`. It sends the narration to ElevenLabs. It saves the MP3 and the timings (captions, the 2 stops, Pin's cues) in `docs/ai-recaps/voiced/`, which is not committed, and checks the 45–90 s length and the 1.5 MB limit.
4. **Review the voice.** Listen to the MP3. Then set `review.voice` the same way. If the script changes after this, voice it again: the seed step refuses a recording that no longer matches its script.
5. **Seed.** Run `npm run recap -- seed <slug>`. It writes `server/db/seeds/043_recap-<slug>-<lang>.sql` for every language that is voiced and fully reviewed, and skips the others with the reason. Then run `npm run db:seed`.

`npm run recap -- check` checks every script's shape, its stops and its estimated length.

## Setup

In `server/.env`:

```
ELEVENLABS_API_KEY=...
ELEVENLABS_VOICE_ID=...          # one voice for every language, or per language:
ELEVENLABS_VOICE_ID_VI=...       # optional; also _EN, _FR
ELEVENLABS_MODEL_ID_VI=...       # optional; defaults: eleven_multilingual_v2 (EN, FR), eleven_flash_v2_5 (VI)
```

The voice must not imitate a real person (spec, Out of scope). The player labels it "AI voice" (BR-3).

## Script format

```json
{
  "lesson": "data-is-food",
  "langs": {
    "en": {
      "lines": [
        { "pose": "talk", "text": "Hi, it’s Pin! …" },
        { "stop": 1 },
        { "pose": "nod", "text": "…" },
        { "stop": 2 },
        { "pose": "talk", "text": "Here’s the big idea. …" }
      ],
      "review": { "script": null, "voice": null }
    }
  }
}
```

- `pose`: what Pin does during that line: `talk`, `nod`, `point` or `think`.
- `{ "stop": N }`: the recap pauses there and asks the lesson's recall question N, in seeded order (FR-3). Each script has stop 1, then stop 2.
- A line before a stop sets up its question without giving the answer. The line after it continues the story (the generation effect). The last line is the lesson's big idea.
- Captions are the narration split into sentences. Long sentences are split again at a comma, so keep sentences short.
