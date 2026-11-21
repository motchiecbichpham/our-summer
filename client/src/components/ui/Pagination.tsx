import { Link } from 'react-router'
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
  if (totalPages <= 1) return null

  const { from, to } = getShownRange(page, pageSize, total)
  const hasPrev = page > 1
  const hasNext = page < totalPages

  return (
    <nav className="pagination" aria-label="Pagination">
      <div className="pagination__controls">
        {hasPrev ? (
          <Link className="btn btn--ghost pagination__step" to={hrefFor(page - 1)} rel="prev">
            ← Previous
          </Link>
        ) : (
          <span className="btn btn--ghost pagination__step is-disabled" aria-disabled="true">
            ← Previous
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
                  aria-label={`Page ${item}`}
                >
                  {item}
                </Link>
              </li>
            ),
          )}
        </ol>

        <span className="pagination__compact">
          Page {page} of {totalPages}
        </span>

        {hasNext ? (
          <Link className="btn btn--ghost pagination__step" to={hrefFor(page + 1)} rel="next">
            Next →
          </Link>
        ) : (
          <span className="btn btn--ghost pagination__step is-disabled" aria-disabled="true">
            Next →
          </span>
        )}
      </div>

      <p className="pagination__summary">
        Showing {from}–{to} of {total}
      </p>
    </nav>
  )
}
