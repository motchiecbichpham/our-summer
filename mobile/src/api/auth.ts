// Port of client/src/api/auth.ts. Sign-in and sign-up ask for a bearer token and return it with the user.
import { fieldOf, type AgeGroup, type ApiErrorCode, type AuthErrorField, type AuthResponse, type ContentLang, type PublicUser } from '../shared'
import { ApiRequestError, SESSION_TRANSPORT_BEARER, SESSION_TRANSPORT_HEADER, apiFetch } from './client'

export type SignUpValues = { nickname: string; email: string; password: string; lang: ContentLang; ageGroup: AgeGroup }
export type SignInValues = { email: string; password: string }

const AUTH_FIELDS: readonly AuthErrorField[] = ['nickname', 'email', 'password', 'ageGroup']

/** The input field a failed auth request is about, if the API named one. */
export const authFieldOf = (err: ApiRequestError): AuthErrorField | undefined =>
  fieldOf({ code: err.code as ApiErrorCode, message: err.message, details: err.details }, AUTH_FIELDS)

const bearerRequest = { headers: { [SESSION_TRANSPORT_HEADER]: SESSION_TRANSPORT_BEARER }, resetSessionOn401: false }

export const fetchMe = async (signal?: AbortSignal) =>
  (await apiFetch<{ user: PublicUser | null }>('/api/auth/me', { signal })).user

export const postSignUp = (values: SignUpValues) =>
  apiFetch<AuthResponse>('/api/auth/sign-up', { method: 'POST', body: values, ...bearerRequest })

export const postSignIn = (values: SignInValues) =>
  apiFetch<AuthResponse>('/api/auth/sign-in', { method: 'POST', body: values, ...bearerRequest })

export const postSignOut = () => apiFetch<void>('/api/auth/sign-out', { method: 'POST', body: {} })
