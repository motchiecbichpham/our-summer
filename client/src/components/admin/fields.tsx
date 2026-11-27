import { type ReactNode } from 'react'
import { useI18n, type MessageKey } from '../../i18n'
import { type EditLang, type Texts } from '../../lib/adminForm'

type BaseProps = {
  id: string
  label: string
  hint?: string
  invalid?: boolean
  className?: string
}

function Field({ id, label, hint, invalid, className = '', children }: BaseProps & { children: ReactNode }) {
  return (
    <div className={`field admin-field ${invalid ? 'is-invalid' : ''} ${className}`.trim()}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">{children}</div>
      {hint && <span className="field__hint">{hint}</span>}
    </div>
  )
}

type TextsFieldProps = BaseProps & {
  lang: EditLang
  value: Texts
  onChange: (value: Texts) => void
  multiline?: boolean
  rows?: number
  /** English may be left empty (an optional field). FR and VI always may: the English text shows instead. */
  optional?: boolean
}

/** A text with FR and VI: edits the language picked at the top of the editor, showing the English as a guide. */
export function TextsField({ lang, value, onChange, multiline, rows = 3, optional, ...base }: TextsFieldProps) {
  const { t } = useI18n()
  const text = value[lang]
  const set = (next: string) => onChange({ ...value, [lang]: next })
  const placeholder = lang === 'en' ? undefined : value.en
  const hint =
    base.hint ?? (lang !== 'en' ? t('admin.translationHint') : optional ? t('admin.optionalHint') : undefined)
  return (
    <Field {...base} hint={hint} label={lang === 'en' ? base.label : `${base.label} · ${lang.toUpperCase()}`}>
      {multiline ? (
        <textarea
          id={base.id}
          value={text}
          rows={rows}
          lang={lang}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value)}
          aria-invalid={base.invalid || undefined}
        />
      ) : (
        <input
          id={base.id}
          type="text"
          value={text}
          lang={lang}
          placeholder={placeholder}
          onChange={(e) => set(e.target.value)}
          aria-invalid={base.invalid || undefined}
        />
      )}
    </Field>
  )
}

type InputFieldProps = BaseProps & {
  value: string
  onChange: (value: string) => void
  type?: 'text' | 'number' | 'url'
  inputMode?: 'numeric' | 'decimal'
  min?: number
  placeholder?: string
  maxLength?: number
}

export function InputField({ value, onChange, type = 'text', inputMode, min, placeholder, maxLength, ...base }: InputFieldProps) {
  return (
    <Field {...base}>
      <input
        id={base.id}
        type={type}
        inputMode={inputMode}
        min={min}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={base.invalid || undefined}
      />
    </Field>
  )
}

type SelectFieldProps = BaseProps & {
  value: string
  options: readonly { value: string; label: MessageKey }[]
  onChange: (value: string) => void
}

export function SelectField({ value, options, onChange, ...base }: SelectFieldProps) {
  const { t } = useI18n()
  return (
    <Field {...base}>
      <select id={base.id} value={value} onChange={(e) => onChange(e.target.value)} aria-invalid={base.invalid || undefined}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {t(o.label)}
          </option>
        ))}
      </select>
    </Field>
  )
}

export function CheckField({ id, label, checked, onChange }: { id: string; label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="field admin-field admin-field--checkbox" htmlFor={id}>
      <span className="admin-field__check">
        <input id={id} type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
        <span className="field__label">{label}</span>
      </span>
    </label>
  )
}
