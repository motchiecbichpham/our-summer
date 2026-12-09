import { en, fr, vi, type MessageKey, type Messages } from './messages'

export type LangCode = 'en' | 'fr' | 'vi'

export const languages: { code: LangCode; name: string; messages: Messages }[] = [
  { code: 'en', name: 'English', messages: en },
  { code: 'fr', name: 'Français', messages: fr },
  { code: 'vi', name: 'Tiếng Việt', messages: vi },
]

export type TranslateParams = Record<string, string | number>
export type Translate = (key: MessageKey, params?: TranslateParams) => string

export function isLangCode(value: unknown): value is LangCode {
  return languages.some((l) => l.code === value)
}

export function format(message: string, params?: TranslateParams): string {
  if (!params) return message
  return message.replace(/\{(\w+)\}/g, (match, name: string) =>
    name in params ? String(params[name]) : match,
  )
}

export function translatorFor(lang: LangCode): Translate {
  const messages = languages.find((l) => l.code === lang)?.messages ?? en
  return (key, params) => format(messages[key] ?? en[key], params)
}
