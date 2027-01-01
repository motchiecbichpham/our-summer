import { Link } from 'react-router'
import { useI18n } from '../../i18n'

export function Brand() {
  const { t } = useI18n()
  return (
    <Link className="brand" to="/" aria-label={t('brand.home')}>
      <span className="brand__mark" aria-hidden="true">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      </span>
      <span className="brand__name">Our Summer</span>
    </Link>
  )
}
