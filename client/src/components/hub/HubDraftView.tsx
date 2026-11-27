import { useEffect, useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { type HubDraftResult } from '../../api/types'
import { useI18n, type MessageKey } from '../../i18n'
import { canComment, checkComment, DRAFT_COMMENT_MAX, stageDevice, stepStates, type DraftView } from '../../lib/hubDraft'
import { Button, Callout } from '../ui'
import { HubStage } from './HubStage'

export type DraftAction = 'comment' | 'confirm' | 'discard' | 'retry'

type HubDraftViewProps = {
  view: DraftView
  /** The event stream dropped; the browser is reconnecting. */
  connectionLost: boolean
  busy: DraftAction | null
  /** Content problems Confirm reported. */
  problems: string[]
  /** Resolves true when the comment was taken (the box then clears). */
  onComment: (comment: string) => Promise<boolean>
  onConfirm: () => void
  onDiscard: () => void
  onRetry: () => void
}

const STEP_TEXT = {
  researching: 'hubDraft.step.researching',
  modelling: 'hubDraft.step.modelling',
  rendering: 'hubDraft.step.rendering',
  checking: 'hubDraft.step.checking',
} as const satisfies Record<string, MessageKey>

const SHELF_LABELS = {
  iot: { role: 'hub.role', modelledOn: 'hub.modelledOn' },
  lab: { role: 'hub.labProperty', modelledOn: 'hub.labGoodFor' },
} as const satisfies Record<string, Record<string, MessageKey>>

/** The draft page body: the steps while designing, then the design to review, comment on and confirm. */
export function HubDraftView(props: HubDraftViewProps) {
  const { t } = useI18n()
  const { draft } = props.view

  return (
    <div className="hub-draft">
      <header className="page-head hub-draft__head">
        <span className="eyebrow">{t(draft.shelf === 'iot' ? 'hubDraft.kindIot' : 'hubDraft.kindLab')}</span>
        <h1 className="title page-head__title">{draft.result?.name ?? draft.name}</h1>
        <p className="hub-draft__request">
          <b>{t('hubDraft.request')}: </b>
          {draft.description}
        </p>
      </header>

      {draft.status === 'designing' && <DesigningPanel {...props} />}
      {draft.status === 'failed' && <FailedPanel {...props} />}
      {draft.status === 'ready' && draft.result && <ReadyPanel {...props} result={draft.result} />}
      {draft.status === 'confirmed' && (
        <Callout tone="tip" title={t('hubDraft.confirmedTitle', { name: draft.result?.name ?? draft.name })}>
          {draft.error && <p className="hub-draft__seed-error">{draft.error}</p>}
          {draft.slug && <Link to={`/device-hub/${draft.slug}`}>{t('hubDraft.openObject')}</Link>}
        </Callout>
      )}
      {draft.status === 'discarded' && <p className="hub-status">{t('hubDraft.discardedTitle')}</p>}

      {draft.rounds.length > 0 && draft.status !== 'designing' && (
        <section className="hub-draft__section" aria-labelledby="hub-draft-rounds">
          <h2 id="hub-draft-rounds" className="hub-draft__section-title">
            {t('hubDraft.rounds')}
          </h2>
          <ol className="hub-draft__rounds">
            {draft.rounds.map((round) => (
              <li key={round.at}>{round.comment}</li>
            ))}
          </ol>
        </section>
      )}
    </div>
  )
}

function DesigningPanel({ view, connectionLost }: HubDraftViewProps) {
  const { t } = useI18n()
  return (
    <section className="hub-draft__section" aria-labelledby="hub-draft-steps" aria-busy="true">
      <h2 id="hub-draft-steps" className="hub-draft__section-title">
        {t('hubDraft.designingTitle', { name: view.draft.name })}
      </h2>
      <p className="hub-draft__muted">{t('hubDraft.designingBody')}</p>
      <ol className="hub-draft__steps" aria-label={t('hubDraft.steps')}>
        {stepStates(view).map(({ step, state }) => (
          <li key={step} className={`hub-draft__step hub-draft__step--${state}`} aria-current={state === 'current' ? 'step' : undefined}>
            <span className="hub-draft__step-name">{t(STEP_TEXT[step])}</span>
            {state === 'current' && view.step?.detail && <span className="hub-draft__step-detail">{view.step.detail}</span>}
          </li>
        ))}
      </ol>
      <p className="hub-draft__muted" role="status">
        {connectionLost ? t('hubDraft.connectionLost') : view.step ? null : t('hubDraft.stepWaiting')}
      </p>
    </section>
  )
}

function FailedPanel(props: HubDraftViewProps) {
  const { t } = useI18n()
  const { draft } = props.view
  const declined = draft.failure === 'agent'
  return (
    <>
      <Callout tone="warn" title={t(declined ? 'hubDraft.declinedTitle' : 'hubDraft.failedTitle')}>
        <p className="hub-draft__error">{draft.error}</p>
        <div className="hub-draft__actions">
          <Button variant="ghost" onClick={props.onRetry} disabled={props.busy !== null}>
            {t('hubDraft.retry')}
          </Button>
          <DiscardButton {...props} />
        </div>
      </Callout>
      {canComment(draft) && <CommentBox {...props} label="hubDraft.answer" />}
    </>
  )
}

function ReadyPanel(props: HubDraftViewProps & { result: HubDraftResult }) {
  const { t } = useI18n()
  const { result } = props
  const { draft } = props.view
  const labels = SHELF_LABELS[result.shelf]
  const texts = [
    { lang: 'EN', name: result.name, role: result.role, modelledOn: result.modelledOn },
    { lang: 'FR', name: result.translations.fr.name, role: result.translations.fr.role, modelledOn: result.translations.fr.modelled_on },
    { lang: 'VI', name: result.translations.vi.name, role: result.translations.vi.role, modelledOn: result.translations.vi.modelled_on },
  ]
  return (
    <>
      <div className="hub-detail hub-draft__review">
        <HubStage device={stageDevice(draft, result)} name={result.name} failed={false} errorText={t('hub.deviceError')} />
        <article className="device-spec">
          <dl className="device-spec__list">
            <dt>{t('hubDraft.category')}</dt>
            <dd>{result.category}</dd>
          </dl>
          {result.sim && (
            <>
              <h2 className="hub-draft__section-title">{t('hubDraft.sim')}</h2>
              <dl className="device-spec__list">
                <dt>{t('hubDraft.archetype')}</dt>
                <dd>{result.sim.archetype}</dd>
                <dt>{t('hubDraft.pins')}</dt>
                <dd>{result.sim.pins.length ? result.sim.pins.join(', ') : t('hubDraft.none')}</dd>
                <dt>{t('hubDraft.behaviour')}</dt>
                <dd>{result.sim.behaviour.length ? result.sim.behaviour.join(', ') : t('hubDraft.none')}</dd>
                <dt>{t('hubDraft.source')}</dt>
                <dd>
                  {result.sim.source ? (
                    <a href={result.sim.source} target="_blank" rel="noreferrer noopener">
                      {result.sim.source}
                    </a>
                  ) : (
                    t('hubDraft.none')
                  )}
                </dd>
              </dl>
            </>
          )}
        </article>
      </div>

      <section className="hub-draft__section" aria-labelledby="hub-draft-catalogue">
        <h2 id="hub-draft-catalogue" className="hub-draft__section-title">
          {t('hubDraft.catalogue')}
        </h2>
        <div className="hub-draft__table-wrap">
          <table className="hub-draft__table">
            <thead>
              <tr>
                <th scope="col">{t('hubDraft.lang')}</th>
                <th scope="col">{t('hubDraft.name')}</th>
                <th scope="col">{t(labels.role)}</th>
                <th scope="col">{t(labels.modelledOn)}</th>
              </tr>
            </thead>
            <tbody>
              {texts.map((row) => (
                <tr key={row.lang}>
                  <th scope="row">{row.lang}</th>
                  <td lang={row.lang.toLowerCase()}>{row.name}</td>
                  <td lang={row.lang.toLowerCase()}>{row.role}</td>
                  <td lang={row.lang.toLowerCase()}>{row.modelledOn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="hub-draft__section" aria-labelledby="hub-draft-assumptions">
        <h2 id="hub-draft-assumptions" className="hub-draft__section-title">
          {t('hubDraft.assumptions')}
        </h2>
        {result.assumptions.length === 0 ? (
          <p className="hub-draft__muted">{t('hubDraft.noAssumptions')}</p>
        ) : (
          <ul className="hub-draft__assumptions">
            {result.assumptions.map((a) => (
              <li key={a.text} className={a.unverified ? 'is-unverified' : undefined}>
                {a.unverified && <span className="hub-draft__flag">{t('hubDraft.unverified')}</span>}
                {a.text}
              </li>
            ))}
          </ul>
        )}
      </section>

      {props.problems.length > 0 && (
        <Callout tone="warn" title={t('hubDraft.problems')}>
          <ul className="hub-draft__problems">
            {props.problems.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </Callout>
      )}

      <CommentBox {...props} label="hubDraft.comment" />

      <div className="hub-draft__actions hub-draft__actions--final">
        <Button variant="pop" onClick={props.onConfirm} disabled={props.busy !== null}>
          {t(props.busy === 'confirm' ? 'hubDraft.confirming' : 'hubDraft.confirm')}
        </Button>
        <DiscardButton {...props} />
      </div>
    </>
  )
}

function CommentBox({ busy, onComment, label }: HubDraftViewProps & { label: MessageKey }) {
  const { t } = useI18n()
  const [comment, setComment] = useState('')
  const [error, setError] = useState<MessageKey | null>(null)

  const submit = async (event: FormEvent) => {
    event.preventDefault()
    const problem = checkComment(comment)
    setError(problem)
    if (problem || busy) return
    if (await onComment(comment.trim())) setComment('')
  }

  return (
    <form className="hub-draft__comment" noValidate onSubmit={submit}>
      <div className={`field admin-field ${error ? 'is-invalid' : ''}`.trim()}>
        <label className="field__label" htmlFor="hub-draft-comment">
          {t(label)}
        </label>
        <div className="field__control">
          <textarea
            id="hub-draft-comment"
            rows={3}
            value={comment}
            maxLength={DRAFT_COMMENT_MAX}
            onChange={(e) => {
              setComment(e.target.value)
              setError(null)
            }}
            aria-invalid={!!error || undefined}
            aria-describedby={`hub-draft-comment-hint${error ? ' hub-draft-comment-error' : ''}`}
          />
        </div>
        <span id="hub-draft-comment-hint" className="field__hint">
          {t('hubDraft.commentHint')}
        </span>
        {error && (
          <p id="hub-draft-comment-error" className="field__error">
            {t(error)}
          </p>
        )}
      </div>
      <div className="hub-draft__actions">
        <Button type="submit" disabled={busy !== null}>
          {t(busy === 'comment' ? 'hubDraft.sending' : 'hubDraft.send')}
        </Button>
      </div>
    </form>
  )
}

/** Discard asks for a second click. */
function DiscardButton({ busy, onDiscard }: HubDraftViewProps) {
  const { t } = useI18n()
  const [confirming, setConfirming] = useState(false)
  useEffect(() => {
    if (!confirming) return
    const timer = setTimeout(() => setConfirming(false), 4000)
    return () => clearTimeout(timer)
  }, [confirming])
  return (
    <Button
      className={`btn--danger ${confirming ? 'is-confirming' : ''}`.trim()}
      disabled={busy !== null}
      onBlur={() => setConfirming(false)}
      onClick={() => {
        if (!confirming) return setConfirming(true)
        setConfirming(false)
        onDiscard()
      }}
    >
      {t(confirming ? 'hubDraft.confirmDiscard' : 'hubDraft.discard')}
    </Button>
  )
}
