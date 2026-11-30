import { type NextFunction, type Request, type Response } from 'express'
import {
  type ApiErrorBody,
  type ApiErrorCode,
  type ApiErrorDetail,
  type ApiErrorDetailCode,
} from '../../types/errors.js'

/** The statuses the API answers errors with (.claude/rules/api-design.md). */
export type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 413 | 415 | 422 | 429 | 500 | 503

const CODE_OF: Record<ErrorStatus, ApiErrorCode> = {
  400: 'bad_request',
  401: 'unauthorized',
  403: 'forbidden',
  404: 'not_found',
  409: 'conflict',
  413: 'payload_too_large',
  415: 'unsupported_media_type',
  422: 'validation_failed',
  429: 'rate_limited',
  500: 'internal_error',
  503: 'service_unavailable',
}

/** `{ error: { code, message, details } }`; the code follows the status unless a more specific one is given. */
export function errorBody(
  status: ErrorStatus,
  message: string,
  details: ApiErrorDetail[] = [],
  code: ApiErrorCode = CODE_OF[status],
): ApiErrorBody {
  return { error: { code, message, details } }
}

export function sendError(
  res: Response,
  status: ErrorStatus,
  message: string,
  details: ApiErrorDetail[] = [],
  code?: ApiErrorCode,
): void {
  res.status(status).json(errorBody(status, message, details, code))
}

/** One field's problem; what kind follows the status the answer goes out with. */
export function fieldError(field: string, message: string, status: ErrorStatus = 422): ApiErrorDetail {
  const code: ApiErrorDetailCode = status === 409 ? 'taken' : status === 403 ? 'incorrect' : 'invalid'
  return { field, message, code }
}

/** The details for a failure that may name one field: none when it doesn't. */
export const fieldErrors = (field: string | undefined, message: string, status?: ErrorStatus): ApiErrorDetail[] =>
  field ? [fieldError(field, message, status)] : []

/** Content rules a save breaks (server/src/content/validate.ts), named by field, or by object when no field is. */
export const contentRuleErrors = (problems: readonly { object: string; path: string; message: string }[]): ApiErrorDetail[] =>
  problems.map((p) => ({ field: p.path || p.object, message: p.message, code: 'content_rule' }))

export const UNSUPPORTED_MEDIA_TYPE = 'Expected application/json'

/** Unknown `/api/*` paths get JSON, not Express's HTML page. */
export function apiNotFound(_req: Request, res: Response): void {
  sendError(res, 404, 'Not found')
}

const bodyParserError = (err: unknown): unknown =>
  typeof err === 'object' && err !== null ? (err as { type?: unknown }).type : undefined

/**
 * The last middleware: any error a handler throws or rejects with (Express 5 forwards rejected promises) ends here
 * and gets a JSON body. Handlers keep their own try/catch only when they answer differently (a fallback, a
 * specific message the client shows).
 */
export function errorHandler(err: unknown, req: Request, res: Response, next: NextFunction): void {
  const type = bodyParserError(err)
  if (type === 'entity.parse.failed') {
    sendError(res, 400, 'Invalid JSON')
    return
  }
  if (type === 'entity.too.large') {
    sendError(res, 413, 'Request body is too large')
    return
  }
  console.error(`${req.method} ${req.originalUrl} failed`, err)
  if (res.headersSent) {
    next(err)
    return
  }
  sendError(res, 500, 'Something went wrong')
}
