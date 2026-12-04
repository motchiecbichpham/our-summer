# Pin's recaps: authoring

How a lesson's recap goes from script to seed ([spec](../specs/ai-lesson-recap.md), scope 7 and BR-2). Nothing here is seeded until every review is done; the app shows only text recall for a lesson and language with no recap.

## Files

One folder per AI lesson, named by its slug. Per language:

```text
docs/recaps/data-is-food/
  en.script.json   the narration lines you write (input to recap:voice)
  en.mp3           the AI-voice narration      (written by recap:voice)
  en.json          its timing and reviews      (written by recap:voice; you mark the reviews)
```

A language with no audio file is simply not seeded (FR-2: English is never a fallback). Audio can be `.mp3`, `.ogg`, `.m4a` or `.webm`, at most 1.5 MB.

### `<lang>.script.json`

```json
{
  "lines": [
    { "text": "Hi, it's Pin! Remember our fruit sorter?", "pose": "talk" },
    { "text": "Why did that happen? Let's see if you remember.", "pose": "think", "stopAfter": true }
  ]
}
```

- One line is one caption: at most 160 characters, read word for word (NFR-2).
- `stopAfter`: exactly 2 lines, never the last. The recap stops when that line ends and asks the lesson's recall question 1, then 2, so the line should lead into its question without giving the answer.
- `pose` (optional): Pin's pose from that line on: `talk`, `nod`, `point` or `think`.
- The whole narration must come out 45 to 90 seconds long (BR-4).

### `<lang>.json`

Written by `recap:voice`; you only change `reviewed`:

```json
{
  "durationSeconds": 61.4,
  "stops": [21.0, 44.5],
  "cues": [{ "at": 0, "pose": "talk" }],
  "captions": [{ "start": 0, "end": 3.2, "text": "Hi, it's Pin! Remember our fruit sorter?" }],
  "voice": { "provider": "elevenlabs", "voiceId": "…", "modelId": "eleven_multilingual_v2" },
  "reviewed": { "script": false, "voice": false, "nativeSpeaker": false }
}
```

Set each `reviewed` flag only once that review is done: `script` (a person read the script against the lesson's seeded hook, big idea, What ifs and recall), `voice` (a person listened to the narration and checked the captions match it), and `nativeSpeaker` for FR and VI. A recording made without `recap:voice` can be timed by hand in the same shape.

## The voice: ElevenLabs

Set in `server/.env` (see `server/.env.example`):

- `ELEVENLABS_API_KEY`: the account's API key. Never commit it.
- `ELEVENLABS_VOICE_ID`: Pin's voice. Use a designed or library voice, never a clone of a real person (spec 2, "Out"). Use the same voice for all lessons and languages.
- `ELEVENLABS_MODEL_ID` (optional): by default `eleven_multilingual_v2` for EN and FR and `eleven_turbo_v2_5` for VI. Check these against ElevenLabs' current model list.

In a Claude Code cloud session, the key is a network secret on the environment for `api.elevenlabs.io` (header `xi-api-key`) instead of `.env`: set `ELEVENLABS_API_KEY` to any placeholder, since the proxy puts the real key in. Run with `NODE_USE_ENV_PROXY=1` so Node's `fetch` goes through the proxy.

## Steps

1. Draft `<lang>.script.json` with an AI tool from the lesson's seeded text (`server/db/seeds/042_ai-basics.sql`): hook, big idea, What ifs, and a lead-in to each of the 2 recall questions. FR and VI are written for the language, not translated word by word.
2. A person reviews the script; a native speaker reviews the FR and VI text.
3. `npm run recap:voice --prefix server -- <slug> <lang>` voices it and writes `<lang>.mp3` and `<lang>.json`, then checks the content rules. Re-run after any change to the script.
4. Listen, check the captions and stops against the audio, and mark the reviews in `<lang>.json`.
5. `npm run recap:seed --prefix server -- <slug>` checks the content rules (`server/src/content/validateRecap.ts`) and the review flags, then writes `server/db/seeds/043_ai-recap-<slug>.sql` (safe to run twice). Commit the folder and the seed together.
6. `npm run db:seed`. `server/src/routes/aiRecap.integration.test.ts` checks every seeded recap against the same rules.

## Drafts

- `data-is-food/en.script.json`: lesson 4, English, not reviewed or voiced yet.
