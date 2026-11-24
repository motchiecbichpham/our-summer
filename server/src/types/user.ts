import { type ContentLang } from './lang.js'

export type PublicUser = {
  id: number
  nickname: string
  email: string
  preferredLang: ContentLang
  /** May create, edit and delete case studies and experiments (/api/admin). */
  isAdmin: boolean
}

export type AuthErrorField = 'nickname' | 'email' | 'password'

export type AuthErrorBody = { error: string; field?: AuthErrorField }

export type Profile = PublicUser & { createdAt: string }

export type ProfileErrorField = AuthErrorField | 'currentPassword' | 'lang'

export type ProfileErrorBody = { error: string; field?: ProfileErrorField }
