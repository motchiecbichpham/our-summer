// SQL helpers shared by the db modules.

/** Escapes `\`, `%` and `_` so user text matches literally inside an `ilike` pattern. */
export function escapeLike(text: string): string {
  return text.replace(/[\\%_]/g, '\\$&')
}

/**
 * The translated value of `alias.column` in `lang`, falling back to English (see docs/data-model/translations.md).
 * Only identifiers are templated: `alias` and `column` are code constants, never user input, and `lang` must be a
 * `$n` placeholder, so values always go through query parameters. Don't pass request data here.
 */
export const translated = (alias: string, lang: string, column: string) =>
  `coalesce(${alias}.translations #>> array[${lang}::text, '${column}'], ${alias}.${column})`
