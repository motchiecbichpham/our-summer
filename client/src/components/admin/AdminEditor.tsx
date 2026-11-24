import { useEffect, useId, useState, type ChangeEvent, type FormEvent } from 'react'
import {
  AdminError,
  createAdminRecord,
  deleteAdminRecord,
  getAdminRecord,
  updateAdminRecord,
  type AdminKind,
} from '../../api/admin'
import { type AdminCoverImageType, type AdminCoverUpload, type AdminProblem } from '../../api/types'
import { useI18n, type MessageKey } from '../../i18n'
import { draftInput, emptyDraft, FIELDS, fieldLabel, recordDraft, type Draft, type FieldSpec } from '../../lib/adminForm'
import { Button, Callout, Card } from '../ui'

const COVER_TYPES: readonly AdminCoverImageType[] = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
const COVER_MAX_BYTES = 2 * 1024 * 1024

type AdminEditorProps = {
  kind: AdminKind
  /** Null: a new record. */
  slug: string | null
  onSaved: (slug: string) => void
  onDeleted: () => void
  onClose: () => void
  /** True when it handled the error (the session is gone or no longer an admin's). */
  onAuthLost: (err: unknown) => boolean
}

type Failure = { message: string; field?: string; problems: AdminProblem[] }

/** The cover change a save sends: left out (keep), a new file, or null (remove). */
type CoverChange = { kind: 'keep' } | { kind: 'new'; upload: AdminCoverUpload; preview: string } | { kind: 'remove' }

const readBase64 = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result).replace(/^data:[^,]*,/, ''))
    reader.onerror = () => reject(reader.error ?? new Error('Could not read the file'))
    reader.readAsDataURL(file)
  })

export function AdminEditor({ kind, slug, onSaved, onDeleted, onClose, onAuthLost }: AdminEditorProps) {
  const { t } = useI18n()
  const formId = useId()
  const [draft, setDraft] = useState<Draft | null>(slug === null ? emptyDraft(kind) : null)
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [cover, setCover] = useState<CoverChange>({ kind: 'keep' })
  const [loadError, setLoadError] = useState(false)
  const [failure, setFailure] = useState<Failure | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (slug === null) return
    const controller = new AbortController()
    getAdminRecord(kind, slug, controller.signal)
      .then((record) => {
        setDraft(recordDraft(kind, record))
        setCoverUrl(record.coverImageUrl)
      })
      .catch((err: unknown) => {
        if (controller.signal.aborted || onAuthLost(err)) return
        console.error(err)
        setLoadError(true)
      })
    return () => controller.abort()
  }, [kind, slug, onAuthLost])

  useEffect(() => {
    if (!saved) return
    const timer = setTimeout(() => setSaved(false), 4000)
    return () => clearTimeout(timer)
  }, [saved])

  const fail = (err: unknown) => {
    if (onAuthLost(err)) return
    if (err instanceof AdminError) {
      setFailure({ message: err.message, field: err.field, problems: err.problems })
      return
    }
    console.error(err)
    setFailure({ message: t('admin.error.generic'), problems: [] })
  }

  const set = (name: string, value: string | boolean) => {
    setDraft((d) => (d ? { ...d, [name]: value } : d))
    setSaved(false)
  }

  const onCoverFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!(COVER_TYPES as readonly string[]).includes(file.type)) {
      setFailure({ message: t('admin.error.coverType'), field: 'cover', problems: [] })
      return
    }
    if (file.size > COVER_MAX_BYTES) {
      setFailure({ message: t('admin.error.coverSize'), field: 'cover', problems: [] })
      return
    }
    try {
      const data = await readBase64(file)
      setCover({ kind: 'new', upload: { type: file.type as AdminCoverImageType, data }, preview: `data:${file.type};base64,${data}` })
      setFailure(null)
    } catch (err) {
      fail(err)
    }
  }

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault()
    if (!draft || busy) return
    const parsed = draftInput(kind, draft)
    if (!parsed.ok) {
      setFailure({ message: `${t(fieldLabel(parsed.field))}: ${t(parsed.error)}`, field: parsed.field, problems: [] })
      return
    }
    const input =
      cover.kind === 'new' ? { ...parsed.input, cover: cover.upload } : cover.kind === 'remove' ? { ...parsed.input, cover: null } : parsed.input
    setBusy(true)
    setFailure(null)
    try {
      const record = slug === null ? await createAdminRecord(kind, input) : await updateAdminRecord(kind, slug, input)
      setDraft(recordDraft(kind, record))
      setCoverUrl(record.coverImageUrl)
      setCover({ kind: 'keep' })
      setSaved(true)
      onSaved(record.slug)
    } catch (err) {
      fail(err)
    } finally {
      setBusy(false)
    }
  }

  const onDelete = async () => {
    if (slug === null || busy) return
    if (!confirmDelete) {
      setConfirmDelete(true)
      return
    }
    setBusy(true)
    try {
      await deleteAdminRecord(kind, slug)
      onDeleted()
    } catch (err) {
      fail(err)
      setBusy(false)
      setConfirmDelete(false)
    }
  }

  const title = slug === null ? t(kind === 'case-studies' ? 'admin.newCase' : 'admin.newExperiment') : slug

  if (loadError) {
    return (
      <Card className="admin-editor" title={title}>
        <Callout tone="warn" title={t('admin.loadError')}>
          <Button className="btn--small" onClick={onClose}>
            {t('admin.close')}
          </Button>
        </Callout>
      </Card>
    )
  }
  if (!draft) {
    return (
      <Card className="admin-editor" title={title}>
        <p role="status">{t('admin.loading')}</p>
      </Card>
    )
  }

  const shownCover = cover.kind === 'new' ? cover.preview : cover.kind === 'remove' ? null : coverUrl

  return (
    <Card className="admin-editor" title={title}>
      <form className="admin-editor__form" onSubmit={(e) => void onSubmit(e)} noValidate>
        {FIELDS[kind].map((f) => (
          <AdminField
            key={f.name}
            id={`${formId}-${f.name}`}
            spec={f}
            value={draft[f.name]}
            invalid={failure?.field === f.name}
            onChange={(v) => set(f.name, v)}
          />
        ))}

        <div className={`field admin-editor__cover ${failure?.field === 'cover' ? 'is-invalid' : ''}`.trim()}>
          <span className="field__label">{t('admin.field.cover')}</span>
          {shownCover ? (
            <img className="admin-editor__cover-img" src={shownCover} alt="" />
          ) : (
            <p className="field__hint">{t('admin.noCover')}</p>
          )}
          <div className="admin-editor__cover-actions">
            <label className="btn btn--ghost btn--small admin-editor__file">
              {t('admin.chooseCover')}
              <input type="file" accept={COVER_TYPES.join(',')} onChange={(e) => void onCoverFile(e)} />
            </label>
            {shownCover && (
              <Button className="btn--small" onClick={() => setCover({ kind: 'remove' })}>
                {t('admin.removeCover')}
              </Button>
            )}
          </div>
          <span className="field__hint">{t('admin.coverHint')}</span>
        </div>

        {failure && (
          <div role="alert">
            <Callout tone="warn" title={failure.message}>
              {failure.problems.length > 0 && (
                <ul className="admin-editor__problems">
                  {failure.problems.map((p, i) => (
                    <li key={i}>
                      <code>{p.path || p.object}</code> {p.message}
                    </li>
                  ))}
                </ul>
              )}
            </Callout>
          </div>
        )}
        {saved && (
          <p role="status" className="admin-editor__saved">
            {t('admin.saved')}
          </p>
        )}

        <div className="admin-editor__actions">
          <Button type="submit" variant="pop" disabled={busy}>
            {t(slug === null ? 'admin.create' : 'admin.save')}
          </Button>
          <Button onClick={onClose} disabled={busy}>
            {t('admin.close')}
          </Button>
          {slug !== null && (
            <Button className="btn--danger admin-editor__delete" variant={confirmDelete ? 'pop' : 'ghost'} onClick={() => void onDelete()} disabled={busy}>
              {t(confirmDelete ? 'admin.confirmDelete' : 'admin.delete')}
            </Button>
          )}
        </div>
      </form>
    </Card>
  )
}

type AdminFieldProps = {
  id: string
  spec: FieldSpec
  value: string | boolean | undefined
  invalid: boolean
  onChange: (value: string | boolean) => void
}

function AdminField({ id, spec, value, invalid, onChange }: AdminFieldProps) {
  const { t } = useI18n()
  const label = t(fieldLabel(spec.name))
  const text = typeof value === 'string' ? value : ''
  const className = `field admin-field admin-field--${spec.kind} ${invalid ? 'is-invalid' : ''}`.trim()

  if (spec.kind === 'checkbox') {
    return (
      <label className={className}>
        <span className="admin-field__check">
          <input id={id} type="checkbox" checked={value === true} onChange={(e) => onChange(e.target.checked)} />
          <span className="field__label">{label}</span>
        </span>
      </label>
    )
  }

  const hint: MessageKey | null = spec.kind === 'json' ? 'admin.jsonHint' : spec.optional ? 'admin.optionalHint' : null
  return (
    <div className={className}>
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="field__control">
        {spec.kind === 'select' ? (
          <select id={id} value={text} onChange={(e) => onChange(e.target.value)} aria-invalid={invalid || undefined}>
            {spec.options?.map((o) => (
              <option key={o.value} value={o.value}>
                {t(o.label)}
              </option>
            ))}
          </select>
        ) : spec.kind === 'textarea' || spec.kind === 'json' ? (
          <textarea
            id={id}
            value={text}
            rows={spec.kind === 'json' ? 8 : 3}
            spellCheck={spec.kind !== 'json'}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid || undefined}
          />
        ) : (
          <input
            id={id}
            type={spec.kind === 'number' ? 'number' : 'text'}
            value={text}
            onChange={(e) => onChange(e.target.value)}
            aria-invalid={invalid || undefined}
          />
        )}
      </div>
      {hint && <span className="field__hint">{t(hint)}</span>}
    </div>
  )
}
