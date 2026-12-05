// Reads the API's error envelope, `{ error: { code, message, details } }` (server/src/types/errors.ts).
import { type ApiError, type ApiErrorCode, type ApiErrorDetail } from './types'

const CODE_OF_STATUS: Partial<Record<number, ApiErrorCode>> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  413: 'payload_too_large',
  415: 'unsupported_media_type',
  422: 'validation_failed',
  429: 'rate_limited',
  503: 'service_unavailable',
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const isDetail = (value: unknown): value is ApiErrorDetail =>
  isRecord(value) && typeof value.field === 'string' && typeof value.message === 'string' && typeof value.code === 'string'

/** The error of a failed response; one built from the status when the body isn't the envelope (a proxy's page). */
export async function readApiError(res: Response): Promise<ApiError> {
  let body: unknown = null
  try {
    body = await res.json()
  } catch {
    // Not JSON: the fallback below names the status.
  }
  const error = isRecord(body) ? body.error : null
  if (isRecord(error) && typeof error.code === 'string' && typeof error.message === 'string') {
    const details = Array.isArray(error.details) ? error.details.filter(isDetail) : []
    return { code: error.code as ApiErrorCode, message: error.message, details }
  }
  return { code: CODE_OF_STATUS[res.status] ?? 'internal_error', message: `Request failed (${res.status})`, details: [] }
}

/** The input field the error is about (content-rule details aside), limited to `allowed` when given. */
export function fieldOf<F extends string>(error: ApiError, allowed?: readonly F[]): F | undefined {
  const fields = error.details.filter((d) => d.code !== 'content_rule').map((d) => d.field)
  const field = allowed ? fields.find((f): f is F => (allowed as readonly string[]).includes(f)) : fields[0]
  return field as F | undefined
}
