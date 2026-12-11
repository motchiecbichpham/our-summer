import { type AgeGroup } from './caseStudy.js'
import { type ContentLang } from './lang.js'

export type PublicUser = {
  id: number
  nickname: string
  email: string
  preferredLang: ContentLang
  /** Asked at sign-up; null for accounts made before it (docs/specs/home-onboarding.md). */
  ageGroup: AgeGroup | null
  /** When the Home product tour was first finished or skipped (ISO), or null (docs/specs/product-tour.md). */
  tourDoneAt: string | null
  /** May create, edit and delete case studies and experiments (/api/admin). */
  isAdmin: boolean
}

/** Body of sign-up and sign-in sent with `X-Session-Transport: bearer` (docs/specs/accounts-sign-in.md, Mobile sessions). */
export type AuthResponse = { user: PublicUser; token: string }

export type AuthErrorField = 'nickname' | 'email' | 'password' | 'ageGroup'

export type Profile = PublicUser & { createdAt: string }

export type ProfileErrorField = AuthErrorField | 'currentPassword' | 'lang'
