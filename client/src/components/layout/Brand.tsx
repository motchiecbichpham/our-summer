import { Link } from 'react-router'
import { useI18n } from '../../i18n'

/** Placeholder logo (a house with a signal) and the product name. */
export function Brand() {
  const { t } = useI18n()
  return (
    <Link className="brand" to="/" aria-label={t('brand.home')}>
      <svg
        className="brand__logo"
        width="30"
        height="30"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 15L16 6l11 9" />
        <path d="M8 13v13h16V13" />
        <path d="M13 26v-6h6v6" />
        <path d="M21 4.5a5 5 0 0 1 5 5M21 1a8.5 8.5 0 0 1 8.5 8.5" />
      </svg>
      <span className="brand__name">
        Our <span className="brand__mark">Summer</span>
      </span>
    </Link>
  )
}
