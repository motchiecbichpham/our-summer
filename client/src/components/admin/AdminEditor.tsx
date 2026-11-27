import { useEffect, useId, useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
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
import {
  type CaseDraft,
  draftInput,
  type DraftOf,
  EDIT_LANGS,
  type EditLang,
  emptyDraft,
  type ExperimentDraft,
  recordDraft,
  SELECTS,
  type Texts,
  TOP_TEXTS,
} from '../../lib/adminForm'
import { Button, Callout, Icon, Pill } from '../ui'
import { CheckField, InputField, SelectField, TextsField } from './fields'
import { useHubItems } from './HubPicker'
import { CharactersEditor, DevicesEditor, MaterialsEditor, TextListEditor } from './lists'

const COVER_TYPES: readonly AdminCoverImageType[] = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']
const COVER_MAX_BYTES = 2 * 1024 * 1024

type AdminEditorProps = {
  kind: AdminKind
  /** Null: a new record. */
  slug: string | null
  /** Where Cancel and the back link go (the list page). */
  backHref: string
  onSaved: (slug: string) => void
  onDeleted: () => void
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

/** Whether `path` (an error's field or problem path) is `prefix` or inside it. */
const within = (path: string, prefix: string) =>
  path === prefix || path.startsWith(`${prefix}.`) || path.startsWith(`${prefix}[`)

export function AdminEditor({ kind, slug, backHref, onSaved, onDeleted, onAuthLost }: AdminEditorProps) {
  const { t } = useI18n()
  const [draft, setDraft] = useState<DraftOf<AdminKind> | null>(slug === null ? emptyDraft(kind) : null)
  const [lang, setLang] = useState<EditLang>('en')
  const [coverUrl, setCoverUrl] = useState<string | null>(null)
  const [cover, setCover] = useState<CoverChange>({ kind: 'keep' })
  const [loadError, setLoadError] = useState(false)
  const [failure, setFailure] = useState<Failure | null>(null)
  const [busy, setBusy] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saved, setSaved] = useState(false)
  const hub = useHubItems(kind === 'case-studies' ? 'iot' : 'lab')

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

  const titleKey: MessageKey = slug === null ? (kind === 'case-studies' ? 'admin.newCase' : 'admin.newExperiment') : 'admin.editing'

  if (loadError || !draft) {
    return (
      <EditorFrame backHref={backHref} kind={kind} title={t(titleKey, { name: slug ?? '' })}>
        {loadError ? (
          <Callout tone="warn" title={t('admin.loadError')}>
            <Link className="btn btn--ghost btn--small" to={backHref}>
              {t('admin.back')}
            </Link>
          </Callout>
        ) : (
          <p role="status">{t('admin.loading')}</p>
        )}
      </EditorFrame>
    )
  }

  const update = (patch: Partial<CaseDraft> | Partial<ExperimentDraft>) => {
    setDraft((d) => (d ? ({ ...d, ...patch } as DraftOf<AdminKind>) : d))
    setSaved(false)
  }

  const fail = (err: unknown) => {
    if (onAuthLost(err)) return
    if (err instanceof AdminError) {
      setFailure({ message: err.message, field: err.field, problems: err.problems })
      return
    }
    console.error(err)
    setFailure({ message: t('admin.error.generic'), problems: [] })
  }

  const errorPaths = failure ? [...(failure.field ? [failure.field] : []), ...failure.problems.map((p) => p.path)] : []
  const invalid = (prefix: string) => errorPaths.some((p) => within(p, prefix))
  /** A top-level text: its own field, or its FR / VI translation. */
  const invalidText = (key: string, column: string) =>
    invalid(key) || errorPaths.some((p) => /^translations\.(fr|vi)\./.test(p) && p.endsWith(`.${column}`))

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
    if (busy) return
    const parsed = draftInput(draft)
    if (!parsed.ok) {
      setFailure({ message: t(parsed.error), field: parsed.field, problems: [] })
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

  const shownCover = cover.kind === 'new' ? cover.preview : cover.kind === 'remove' ? null : coverUrl
  const top = TOP_TEXTS[kind] as Record<string, string>
  const text = (key: keyof typeof top & string, label: MessageKey, more: { multiline?: boolean; rows?: number; optional?: boolean; onChange?: (v: Texts) => void } = {}) => (
    <TextsField
      id={`f-${key}`}
      label={t(label)}
      lang={lang}
      value={(draft as unknown as Record<string, Texts>)[key]}
      invalid={invalidText(key, top[key])}
      multiline={more.multiline}
      rows={more.rows}
      optional={more.optional}
      onChange={more.onChange ?? ((v) => update({ [key]: v }))}
    />
  )

  const title = slug === null ? t(titleKey) : t(titleKey, { name: draft.name.en || slug })

  return (
    <EditorFrame backHref={backHref} kind={kind} title={title} status={slug === null ? null : draft.status}>
      <form className="admin-editor" onSubmit={(e) => void onSubmit(e)} noValidate>
        <LangTabs lang={lang} onChange={setLang} />

        <section className="card admin-section">
          <h2 className="eyebrow card__title">{t('admin.section.basics')}</h2>
          <div className="admin-grid">
            {text('name', 'admin.field.name')}
            <SelectField
              id="f-status"
              label={t('admin.field.status')}
              value={draft.status}
              options={SELECTS.status}
              onChange={(v) => update({ status: v as 'draft' | 'published' })}
            />
            <div className="admin-grid__wide">{text('shortDescription', 'admin.field.shortDescription', { multiline: true, rows: 2 })}</div>
            {draft.kind === 'experiments' ? (
              <>
                <div className="admin-grid__wide">{text('phenomenon', 'admin.field.phenomenon', { multiline: true, rows: 4 })}</div>
                <SelectField id="f-topic" label={t('admin.field.topic')} value={draft.topic} options={SELECTS.topic} onChange={(v) => update({ topic: v })} />
              </>
            ) : (
              <>
                {text('locationName', 'admin.field.locationName')}
                <InputField
                  id="f-country"
                  label={t('admin.field.countryCode')}
                  hint={t('admin.countryHint')}
                  value={draft.countryCode}
                  maxLength={2}
                  invalid={invalid('countryCode')}
                  onChange={(v) => update({ countryCode: v.toUpperCase() })}
                />
                <SelectField id="f-domain" label={t('admin.field.domain')} value={draft.domain} options={SELECTS.domain} onChange={(v) => update({ domain: v })} />
              </>
            )}
            <SelectField id="f-age" label={t('admin.field.ageGroup')} value={draft.ageGroup} options={SELECTS.ageGroup} onChange={(v) => update({ ageGroup: v })} />
            <SelectField
              id="f-difficulty"
              label={t('admin.field.difficulty')}
              value={draft.difficulty}
              options={SELECTS.difficulty}
              onChange={(v) => update({ difficulty: v })}
            />
            <InputField
              id="f-minutes"
              type="number"
              min={1}
              label={t('admin.field.estimatedMinutes')}
              value={draft.estimatedMinutes}
              invalid={invalid('estimatedMinutes')}
              onChange={(v) => update({ estimatedMinutes: v })}
            />
            {draft.kind === 'experiments' && (
              <div className="admin-grid__wide">
                <CheckField id="f-adult" label={t('admin.field.needsAdult')} checked={draft.needsAdult} onChange={(v) => update({ needsAdult: v })} />
              </div>
            )}
          </div>
        </section>

        <section className={`card admin-section admin-cover ${invalid('cover') ? 'is-invalid' : ''}`.trim()}>
          <h2 className="eyebrow card__title">{t('admin.field.cover')}</h2>
          <div className="admin-cover__body">
            <div className="admin-cover__preview">
              {shownCover ? <img src={shownCover} alt="" /> : <p className="field__hint">{t('admin.noCover')}</p>}
            </div>
            <div className="admin-cover__side">
              <div className="admin-cover__actions">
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
              {text('coverImageAlt', 'admin.field.coverImageAlt')}
            </div>
          </div>
        </section>

        {draft.kind === 'case-studies' ? (
          <>
            <section className="card admin-section">
              <h2 className="eyebrow card__title">{t('admin.section.story')}</h2>
              <div className="admin-grid admin-grid--single">
                {text('storySetting', 'admin.field.storySetting', { multiline: true, rows: 4 })}
                {text('storyProblem', 'admin.field.storyProblem', { multiline: true, rows: 4 })}
                {text('storyStakes', 'admin.field.storyStakes', { multiline: true, rows: 3 })}
                {text('mission', 'admin.field.mission', { multiline: true, rows: 3 })}
                {text('realWorldNote', 'admin.field.realWorldNote', { multiline: true, rows: 3, optional: true })}
              </div>
            </section>
            <CharactersEditor rows={draft.characters} lang={lang} invalid={invalid} onChange={(characters) => update({ characters })} />
            <DevicesEditor rows={draft.devices} lang={lang} items={hub} invalid={invalid} onChange={(devices) => update({ devices })} />
            <section className="card admin-section">
              <h2 className="eyebrow card__title">{t('admin.section.output')}</h2>
              <div className="admin-grid">
                <InputField
                  id="f-kit"
                  label={t('admin.field.kitSlug')}
                  hint={t('admin.optionalHint')}
                  value={draft.kitSlug}
                  invalid={invalid('kitSlug')}
                  onChange={(v) => update({ kitSlug: v })}
                />
                <InputField
                  id="f-output-url"
                  type="url"
                  label={t('admin.field.outputImageUrl')}
                  hint={t('admin.optionalHint')}
                  value={draft.outputImageUrl}
                  invalid={invalid('outputImageUrl')}
                  onChange={(v) => update({ outputImageUrl: v })}
                />
                <div className="admin-grid__wide">{text('outputImageAlt', 'admin.field.outputImageAlt', { optional: true })}</div>
              </div>
            </section>
          </>
        ) : (
          <>
            <MaterialsEditor rows={draft.materials} lang={lang} items={hub} invalid={invalid} onChange={(materials) => update({ materials })} />
            <TextListEditor name="steps" rows={draft.steps} lang={lang} invalid={invalid} onChange={(steps) => update({ steps })} />
            <TextListEditor name="safety" rows={draft.safety} lang={lang} invalid={invalid} onChange={(safety) => update({ safety })} />
          </>
        )}

        <details className={`card admin-section admin-advanced ${invalid('practice') ? 'is-invalid' : ''}`.trim()} open={invalid('practice') || undefined}>
          <summary className="eyebrow">{t('admin.section.advanced')}</summary>
          <p className="admin-section__hint">{t('admin.practiceHint')}</p>
          <div className="field admin-field">
            <label className="field__label" htmlFor="f-practice">
              {t('admin.field.practice')}
            </label>
            <div className="field__control">
              <textarea
                id="f-practice"
                value={draft.practice}
                rows={10}
                spellCheck={false}
                onChange={(e) => update({ practice: e.target.value })}
                aria-invalid={invalid('practice') || undefined}
              />
            </div>
          </div>
        </details>

        <div className="admin-editor__bar">
          {failure && (
            <div role="alert" className="admin-editor__failure">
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
          <div className="admin-editor__actions">
            <Button type="submit" variant="pop" disabled={busy}>
              {t(slug === null ? 'admin.create' : 'admin.save')}
            </Button>
            <Link className="btn btn--ghost" to={backHref}>
              {t('admin.cancel')}
            </Link>
            {saved && (
              <p role="status" className="admin-editor__saved">
                {t('admin.saved')}
              </p>
            )}
            {slug !== null && (
              <Button
                className="btn--danger admin-editor__delete"
                variant={confirmDelete ? 'pop' : 'ghost'}
                onClick={() => void onDelete()}
                onBlur={() => setConfirmDelete(false)}
                disabled={busy}
              >
                <Icon name="trash" size={14} />
                {t(confirmDelete ? 'admin.confirmDelete' : 'admin.delete')}
              </Button>
            )}
          </div>
        </div>
      </form>
    </EditorFrame>
  )
}

function EditorFrame({ backHref, kind, title, status, children }: {
  backHref: string
  kind: AdminKind
  title: string
  status?: 'draft' | 'published' | null
  children: ReactNode
}) {
  const { t } = useI18n()
  return (
    <div className="admin-page">
      <Link className="admin-page__back" to={backHref}>
        ← {t(kind === 'case-studies' ? 'admin.backToCases' : 'admin.backToLab')}
      </Link>
      <header className="admin-page__head">
        <h1 className="title">{title}</h1>
        {status && (
          <Pill tone={status === 'published' ? 'green' : 'sand'} kind="label">
            {t(status === 'published' ? 'admin.status.published' : 'admin.status.draft')}
          </Pill>
        )}
      </header>
      {children}
    </div>
  )
}

/** Which language the text fields edit. English is required; FR and VI fall back to it. */
function LangTabs({ lang, onChange }: { lang: EditLang; onChange: (lang: EditLang) => void }) {
  const { t } = useI18n()
  const id = useId()
  return (
    <div className="admin-langs">
      <span id={id} className="admin-langs__label">
        {t('admin.editLanguage')}
      </span>
      <div className="admin-langs__tabs" role="group" aria-labelledby={id}>
        {EDIT_LANGS.map((l) => (
          <button key={l} type="button" className="admin-langs__tab" aria-pressed={lang === l} onClick={() => onChange(l)}>
            {t(`admin.lang.${l}` as MessageKey)}
          </button>
        ))}
      </div>
      <span className="admin-langs__hint">{t(lang === 'en' ? 'admin.langHintEn' : 'admin.langHintOther')}</span>
    </div>
  )
}
