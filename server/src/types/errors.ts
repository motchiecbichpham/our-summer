// The body of every error response (.claude/rules/api-design.md): `{ error: { code, message, details } }`.

/** What went wrong, for code to branch on. `message` is for people and may change. */
export type ApiErrorCode =
  /** 400: broken JSON, or a query or path parameter the API doesn't accept. */
  | 'bad_request'
  /** 401: not signed in. */
  | 'unauthorized'
  /** 403: signed in, but not allowed (or a wrong current password). */
  | 'forbidden'
  /** 404 */
  | 'not_found'
  /** 409: the request clashes with the current state (a taken email, a design already running...). */
  | 'conflict'
  /** 409: a practice move before the mission or lab was started. */
  | 'not_started'
  /** 409: a practice move after the attempt ended. */
  | 'attempt_over'
  /** 409: the board or bench changed in another tab; the body also has the current `progress`. */
  | 'stale_progress'
  /** 413 */
  | 'payload_too_large'
  /** 415: a body that isn't application/json. */
  | 'unsupported_media_type'
  /** 422: valid JSON whose data breaks a rule; `details` names the fields. */
  | 'validation_failed'
  /** 429: too many tries; the response has a Retry-After header. */
  | 'rate_limited'
  /** 500: unexpected; the message never says why. */
  | 'internal_error'
  /** 503: a dependency (the database) is down; the response has a Retry-After header. */
  | 'service_unavailable'

/** What is wrong with one field. */
export type ApiErrorDetailCode =
  /** The value breaks an input rule. */
  | 'invalid'
  /** The value is already used (an email, a slug). */
  | 'taken'
  /** The value doesn't match what is stored (the current password). */
  | 'incorrect'
  /** The saved object breaks a content rule (server/src/content/validate.ts). */
  | 'content_rule'

export type ApiErrorDetail = {
  /** The input field (`email`, `steps.2.text`), or the object a content rule is about when no field is. */
  field: string
  message: string
  code: ApiErrorDetailCode
}

export type ApiError = { code: ApiErrorCode; message: string; details: ApiErrorDetail[] }

export type ApiErrorBody = { error: ApiError }
