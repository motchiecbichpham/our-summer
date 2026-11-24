import { type AdminContentSummary } from '../../api/types'
import { useI18n } from '../../i18n'
import { Button, Card, Pill } from '../ui'

type AdminListProps = {
  /** Null while loading. */
  items: AdminContentSummary[] | null
  selected: { slug: string | null } | null
  onNew: () => void
  onEdit: (slug: string) => void
}

export function AdminList({ items, selected, onNew, onEdit }: AdminListProps) {
  const { t } = useI18n()
  return (
    <Card className="admin-list">
      <div className="admin-list__head">
        <h2 className="eyebrow">{t('admin.listTitle')}</h2>
        <Button variant="pop" className="btn--small" onClick={onNew} aria-pressed={selected?.slug === null}>
          {t('admin.new')}
        </Button>
      </div>
      {items === null ? (
        <p role="status" className="admin-list__empty">
          {t('admin.loading')}
        </p>
      ) : items.length === 0 ? (
        <p className="admin-list__empty">{t('admin.empty')}</p>
      ) : (
        <ul className="admin-list__items">
          {items.map((item) => (
            <li key={item.slug}>
              <button
                type="button"
                className={`admin-list__item ${selected?.slug === item.slug ? 'is-active' : ''}`.trim()}
                aria-current={selected?.slug === item.slug ? 'true' : undefined}
                onClick={() => onEdit(item.slug)}
              >
                <span className="admin-list__name">{item.name}</span>
                <span className="admin-list__slug">{item.slug}</span>
                <Pill tone={item.status === 'published' ? 'green' : 'sand'} kind="label">
                  {t(item.status === 'published' ? 'admin.status.published' : 'admin.status.draft')}
                </Pill>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  )
}
