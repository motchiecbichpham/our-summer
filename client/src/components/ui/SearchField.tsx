import { useRef, type FormEvent } from 'react'
import { Icon } from './Icon'

type SearchFieldProps = {
  value: string
  onChange: (value: string) => void
  /** Enter: search now instead of waiting */
  onSubmit: () => void
  /** The × button */
  onClear: () => void
  label: string
  placeholder: string
  clearLabel: string
  maxLength?: number
}

/** Search input with an icon and a clear button. */
export function SearchField({
  value,
  onChange,
  onSubmit,
  onClear,
  label,
  placeholder,
  clearLabel,
  maxLength,
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    onSubmit()
  }

  return (
    <form role="search" className="control search-field" onSubmit={submit}>
      <Icon name="search" />
      <input
        ref={inputRef}
        className="search-field__input"
        type="search"
        aria-label={label}
        placeholder={placeholder}
        value={value}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
      {value && (
        <button
          type="button"
          className="search-field__clear"
          aria-label={clearLabel}
          onClick={() => {
            onClear()
            inputRef.current?.focus()
          }}
        >
          <Icon name="close" size={14} />
        </button>
      )}
    </form>
  )
}
