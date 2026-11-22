import { type ContentLang } from './caseStudy.js'

export type PublicUser = {
  id: number
  nickname: string
  email: string
  preferredLang: ContentLang
}

export type AuthErrorField = 'nickname' | 'email' | 'password'

export type AuthErrorBody = { error: string; field?: AuthErrorField }

export type Profile = PublicUser & { createdAt: string }

export type ProfileErrorField = AuthErrorField | 'currentPassword' | 'lang'

export type ProfileErrorBody = { error: string; field?: ProfileErrorField }
