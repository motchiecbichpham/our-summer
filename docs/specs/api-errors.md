# API errors

Every error response from `/api/*` has the same body, as `.claude/rules/api-design.md` asks:

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Enter a valid email",
    "details": [{ "field": "email", "message": "Enter a valid email", "code": "invalid" }]
  }
}
```

- `code` is for code to branch on. `message` is for people (English) and may change. The client shows its own translated text and only falls back to `message`.
- `details` lists the fields the error is about. It is `[]` when no field is.
- The types are `ApiErrorBody`, `ApiError`, `ApiErrorDetail` in `server/src/types/errors.ts`, mirrored in `client/src/api/types.ts`.
- On the server, use `sendError(res, status, message, details?, code?)` and `fieldError` / `fieldErrors` / `contentRuleErrors` from `server/src/routes/errors.ts`. The code follows the status unless a more specific one is given.
- On the client, `readApiError(res)` and `fieldOf(error, allowed?)` from `client/src/api/errors.ts` read it. A body that isn't the envelope (a proxy's HTML page) gives `Request failed (<status>)` and a code that matches the status.

Specs written before this format show error bodies as `{ "error": "<text>", "field": "<name>" }`. Read `"<text>"` as `error.message` and `field` as `error.details[0].field`.

## Status and code

| Status | `code` | When |
|---|---|---|
| `400` | `bad_request` | Broken JSON, or a query or path parameter the API doesn't accept (`lang=de`, `page=0`, `age=adult`) |
| `401` | `unauthorized` | Not signed in, or a wrong email or password at sign-in |
| `403` | `forbidden` | Signed in but not an admin, an admin on a bearer (mobile) session calling `/api/admin` (`Admin tools are only on the web`), or a wrong current password |
| `404` | `not_found` | Unknown, malformed or draft slug; unknown `/api/*` path |
| `409` | `conflict` | A taken email or slug, a design already running, a draft in the wrong state |
| `409` | `not_started` | A practice or lab call before `start` |
| `409` | `attempt_over` | A practice call on an attempt that ended (stale `attempt`) |
| `409` | `stale_progress` | The board or bench changed in another tab. The body also has the current `progress` next to `error` |
| `413` | `payload_too_large` | The body is over the limit |
| `415` | `unsupported_media_type` | A write without `Content-Type: application/json` |
| `422` | `validation_failed` | Valid JSON whose data breaks a rule: a bad field, a fact not in the case, a content rule |
| `429` | `rate_limited` | Too many tries. A `Retry-After` header gives the seconds |
| `500` | `internal_error` | Anything unexpected. The message never says why; the server logs it |
| `503` | `service_unavailable` | `GET /api/health` when the database is down, with `Retry-After` |

## Details

| `details[].code` | Meaning |
|---|---|
| `invalid` | The value breaks an input rule (`422`) |
| `taken` | The value is already used, like an email (`409`) |
| `incorrect` | The value doesn't match what is stored, like the current password (`403`) |
| `content_rule` | A saved object breaks a rule in `server/src/content/validate.ts` (admin saves, Hub draft confirm). `field` is the path (`materials[0].material`), or the object when the rule has no path |

## What isn't covered

- Success bodies are unchanged: they are not wrapped in `{ "data": ... }`.
- The Device Hub draft event stream sends draft states, not this envelope. A failed design is a draft with `status: "failed"` and its own `error` text.
