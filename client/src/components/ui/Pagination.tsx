import { Link } from 'react-router'
import { useI18n } from '../../i18n'
import { getPageItems, getShownRange } from '../../lib/pagination'

type PaginationProps = {
  page: number
  totalPages: number
  total: number
  pageSize: number
  /** URL for a page number */
  hrefFor: (page: number) => string
}

/** Previous / numbered pages / Next, as real links. Hidden when there's only one page. */
export function Pagination({ page, totalPages, total, pageSize, hrefFor }: PaginationProps) {
  const { t } = useI18n()
  if (totalPages <= 1) return null

  const { from, to } = getShownRange(page, pageSize, total)
  const hasPrev = page > 1
  const hasNext = page < totalPages

  return (
    <nav className="pagination" aria-label={t('pagination.label')}>
      <div className="pagination__controls">
        {hasPrev ? (
          <Link className="btn btn--ghost pagination__step" to={hrefFor(page - 1)} rel="prev">
            {t('pagination.previous')}
          </Link>
        ) : (
          <span className="btn btn--ghost pagination__step is-disabled" aria-disabled="true">
            {t('pagination.previous')}
          </span>
        )}

        <ol className="pagination__pages">
          {getPageItems(page, totalPages).map((item, i) =>
            item === 'gap' ? (
              <li key={`gap-${i}`} className="pagination__gap" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={item}>
                <Link
                  className={`pagination__page ${item === page ? 'btn--pop is-current' : ''}`.trim()}
                  to={hrefFor(item)}
                  aria-current={item === page ? 'page' : undefined}
                  aria-label={t('pagination.page', { n: item })}
                >
                  {item}
                </Link>
              </li>
            ),
          )}
        </ol>

        <span className="pagination__compact">
          {t('pagination.pageOf', { page, total: totalPages })}
        </span>

        {hasNext ? (
          <Link className="btn btn--ghost pagination__step" to={hrefFor(page + 1)} rel="next">
            {t('pagination.next')}
          </Link>
        ) : (
          <span className="btn btn--ghost pagination__step is-disabled" aria-disabled="true">
            {t('pagination.next')}
          </span>
        )}
      </div>

      <p className="pagination__summary">
        {t('pagination.showing', { from, to, total })}
      </p>
    </nav>
  )
}
