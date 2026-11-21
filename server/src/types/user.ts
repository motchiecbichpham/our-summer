// API response types. The client keeps a matching copy in client/src/api/types.ts.
import { type ContentLang } from './caseStudy.js'

/** A signed-in student as the API returns them. Never includes the password hash. */
export type PublicUser = {
  id: number
  nickname: string
  email: string
  preferredLang: ContentLang
}

export type AuthErrorField = 'nickname' | 'email' | 'password'

/** Body of every auth error response. */
export type AuthErrorBody = { error: string; field?: AuthErrorField }
