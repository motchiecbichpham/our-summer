import { Link } from 'react-router'
import { type HubDraftSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { draftPath, DRAFT_STATUS_TEXT } from '../../lib/hubDraft'

/** "Drafts in progress" above the Device Hub tabs, for admins: one link per open draft. Nothing when there are none. */
export function HubDraftsList({ items }: { items: HubDraftSummary[] }) {
  const { t } = useI18n()
  if (items.length === 0) return null
  return (
    <section className="hub-drafts" aria-labelledby="hub-drafts-title">
      <h2 id="hub-drafts-title" className="hub-drafts__title">
        {t('hubDraft.drafts')}
      </h2>
      <ul className="hub-drafts__list">
        {items.map((item) => (
          <li key={item.id}>
            <Link className={`hub-drafts__item hub-drafts__item--${item.status}`} to={draftPath(item.id)}>
              <span className="hub-drafts__name">{item.name}</span>
              <span className="hub-drafts__status">{t(DRAFT_STATUS_TEXT[item.status])}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
