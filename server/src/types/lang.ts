export type ContentLang = 'en' | 'fr' | 'vi'

export const TRANSLATION_LANGS = ['fr', 'vi'] as const satisfies readonly Exclude<ContentLang, 'en'>[]
