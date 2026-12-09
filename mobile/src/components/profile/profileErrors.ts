// The mobile adapter for the shared profile rules (client/src/lib/profileRules.ts): reads an ApiRequestError's
// status and field. A 401 already signed the app out in apiFetch, so the screens only need to stop.
import { ApiNetworkError, ApiRequestError } from '../../api/client'
import { fieldOf, profileErrorOf, PROFILE_ERROR_FIELDS, type ApiErrorCode, type ProfileErrorView } from '../../shared'

export function profileErrorView(err: unknown): ProfileErrorView {
  if (err instanceof ApiNetworkError) return { kind: 'form', message: 'mobile.offline' }
  if (!(err instanceof ApiRequestError)) return { kind: 'form', message: 'profile.errServer' }
  const field = fieldOf({ code: err.code as ApiErrorCode, message: err.message, details: err.details }, PROFILE_ERROR_FIELDS)
  return profileErrorOf(err.status, field)
}
