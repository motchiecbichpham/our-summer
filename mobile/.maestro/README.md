# Maestro flows

End-to-end flows for the mobile app: `sign-in`, `ai-lesson`, `lab-practice` and `language-switch`. Each one signs up a fresh student (`subflows/sign-up.yaml`, a unique `e2e+<time>@example.com`), so the flows share no state.

## Prerequisites

- [Maestro](https://maestro.mobile.dev) installed (`curl -fsSL "https://get.maestro.mobile.dev" | bash`).
- The API running locally with the real seeds: `npm run db:migrate && npm run db:seed`, then `npm run dev:server:mobile` from the repo root (port 3001; it also serves the 3D bench). Use a development database: the flows create accounts.
- A build of the app (development or preview) installed on an iOS simulator or an Android emulator, with `EXPO_PUBLIC_API_URL` pointing at the server: `http://localhost:3001` for the iOS simulator, `http://10.0.2.2:3001` for the Android emulator.
- English as the device language: the flows match the English interface text.

## Run

```
maestro test mobile/.maestro
maestro test mobile/.maestro/ai-lesson.yaml   # one flow
```

The 3D bench may not render on a CI device; `lab-practice` uses only the side panel, the header and the Steps popup. The flows are unverified against a device until the first run (see the release checklist in `docs/specs/mobile-app.md`).
