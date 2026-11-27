import { useEffect, useRef, useState, type FormEvent } from 'react'
import { AdminError } from '../../api/admin'
import { createHubDraft } from '../../api/hubDrafts'
import { type HubDraftShelf } from '../../api/types'
import { useI18n, type MessageKey } from '../../i18n'
import {
  checkDraftRequest,
  DRAFT_DESCRIPTION_MAX,
  DRAFT_NAME_MAX,
  type DraftRequestErrors,
  type DraftRequestForm,
} from '../../lib/hubDraft'
import { useOnAuthLost } from '../admin/AdminContentControls'
import { Button, useToast } from '../ui'

type HubDraftDialogProps = {
  /** The shelf of the tab the admin was on. */
  shelf: HubDraftShelf
  onClose: () => void
  onCreated: (id: string) => void
}

const SHELVES: { value: HubDraftShelf; label: MessageKey }[] = [
  { value: 'iot', label: 'hubDraft.kindIot' },
  { value: 'lab', label: 'hubDraft.kindLab' },
]

/** The Create popup of the Device Hub: kind, name and a short description, then the agent starts designing. */
export function HubDraftDialog({ shelf, onClose, onCreated }: HubDraftDialogProps) {
  const { t } = useI18n()
  const notify = useToast()
  const onAuthLost = useOnAuthLost()
  const ref = useRef<HTMLDialogElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const descriptionRef = useRef<HTMLTextAreaElement>(null)
  const [form, setForm] = useState<DraftRequestForm>({ shelf, name: '', description: '' })
  const [errors, setErrors] = useState<DraftRequestErrors>({})
  const [formError, setFormError] = useState<string | null>(null)
  const [pending, setPending] = useState(false)
  const pendingRef = useRef(false)

  useEffect(() => {
    const dialog = ref.current
    if (dialog && !dialog.open) dialog.showModal()
    nameRef.current?.focus()
  }, [])

  const set = (changes: Partial<DraftRequestForm>) => {
    setForm((prev) => ({ ...prev, ...changes }))
    setErrors((prev) => ({ ...prev, ...Object.fromEntries(Object.keys(changes).map((k) => [k, undefined])) }))
    setFormError(null)
  }

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    if (pendingRef.current) return
    const found = checkDraftRequest(form)
    setErrors(found)
    if (found.name) return nameRef.current?.focus()
    if (found.description) return descriptionRef.current?.focus()
    pendingRef.current = true
    setPending(true)
    try {
      const { id } = await createHubDraft({ shelf: form.shelf, name: form.name.trim(), description: form.description.trim() })
      notify({ tone: 'success', title: t('hubDraft.toast.created', { name: form.name.trim() }) })
      onCreated(id)
    } catch (err) {
      if (onAuthLost(err)) return onClose()
      if (err instanceof AdminError && err.status === 409) setFormError(t('hubDraft.errBusy'))
      else if (err instanceof AdminError && err.status !== 0) setFormError(err.message)
      else setFormError(t('hubDraft.errGeneric'))
    } finally {
      pendingRef.current = false
      setPending(false)
    }
  }

  return (
    <dialog
      ref={ref}
      className="sim-dialog hub-draft-dialog"
      aria-labelledby="hub-draft-dialog-title"
      aria-describedby="hub-draft-dialog-body"
      onCancel={(e) => {
        e.preventDefault()
        if (!pendingRef.current) onClose()
      }}
    >
      <h2 id="hub-draft-dialog-title" className="title">
        {t('hubDraft.dialogTitle')}
      </h2>
      <p id="hub-draft-dialog-body" className="hub-draft-dialog__body">
        {t('hubDraft.dialogBody')}
      </p>
      <form className="hub-draft-form" noValidate onSubmit={submit} aria-busy={pending}>
        <fieldset className="hub-draft-form__kind">
          <legend className="field__label">{t('hubDraft.kind')}</legend>
          {SHELVES.map((option) => (
            <label key={option.value} className="hub-draft-form__radio">
              <input
                type="radio"
                name="hub-draft-shelf"
                value={option.value}
                checked={form.shelf === option.value}
                onChange={() => set({ shelf: option.value })}
              />
              {t(option.label)}
            </label>
          ))}
        </fieldset>

        <div className={`field admin-field ${errors.name ? 'is-invalid' : ''}`.trim()}>
          <label className="field__label" htmlFor="hub-draft-name">
            {t('hubDraft.name')}
          </label>
          <div className="field__control">
            <input
              ref={nameRef}
              id="hub-draft-name"
              type="text"
              value={form.name}
              maxLength={DRAFT_NAME_MAX}
              required
              onChange={(e) => set({ name: e.target.value })}
              aria-invalid={!!errors.name || undefined}
              aria-describedby={errors.name ? 'hub-draft-name-error' : undefined}
            />
          </div>
          {errors.name && (
            <p id="hub-draft-name-error" className="field__error">
              {t(errors.name)}
            </p>
          )}
        </div>

        <div className={`field admin-field ${errors.description ? 'is-invalid' : ''}`.trim()}>
          <label className="field__label" htmlFor="hub-draft-description">
            {t('hubDraft.description')}
          </label>
          <div className="field__control">
            <textarea
              ref={descriptionRef}
              id="hub-draft-description"
              rows={4}
              value={form.description}
              maxLength={DRAFT_DESCRIPTION_MAX}
              required
              onChange={(e) => set({ description: e.target.value })}
              aria-invalid={!!errors.description || undefined}
              aria-describedby={`hub-draft-description-hint${errors.description ? ' hub-draft-description-error' : ''}`}
            />
          </div>
          <span id="hub-draft-description-hint" className="field__hint">
            {t('hubDraft.descriptionHint')}
          </span>
          {errors.description && (
            <p id="hub-draft-description-error" className="field__error">
              {t(errors.description)}
            </p>
          )}
        </div>

        <div aria-live="polite">{formError && <p className="field__error">{formError}</p>}</div>
        <div className="hub-draft-form__actions">
          <Button onClick={onClose} disabled={pending}>
            {t('hubDraft.cancel')}
          </Button>
          <Button type="submit" variant="pop" disabled={pending}>
            {t(pending ? 'hubDraft.submitting' : 'hubDraft.submit')}
          </Button>
        </div>
      </form>
    </dialog>
  )
}
