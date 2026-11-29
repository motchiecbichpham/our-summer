import { Component, type ErrorInfo, type ReactNode } from 'react'
import { useI18n } from '../../i18n'
import { Button, Callout } from '../ui'

type AppErrorBoundaryProps = { children: ReactNode }
type AppErrorBoundaryState = { failed: boolean }

/**
 * Catches a render error anywhere in the page so the app shows a way out instead of going blank. Data errors stay
 * with each page (its own error state and Try again); this is only for what nothing else caught. `App` keys it by
 * path, so moving to another page starts it fresh.
 */
export class AppErrorBoundary extends Component<AppErrorBoundaryProps, AppErrorBoundaryState> {
  state: AppErrorBoundaryState = { failed: false }

  static getDerivedStateFromError(): AppErrorBoundaryState {
    return { failed: true }
  }

  componentDidCatch(error: unknown, info: ErrorInfo): void {
    console.error('The page crashed', error, info.componentStack)
  }

  render(): ReactNode {
    return this.state.failed ? <AppErrorFallback /> : this.props.children
  }
}

/** Standalone (no top bar): the crash may have come from the shell itself. */
export function AppErrorFallback() {
  const { t } = useI18n()
  return (
    <main className="page-state" role="alert">
      <Callout tone="warn" title={t('appError.title')}>
        <p>{t('appError.body')}</p>
        <div className="page-state__actions">
          <Button variant="pop" onClick={() => window.location.reload()}>
            {t('appError.reload')}
          </Button>
          {/* A full page load, not a router link: the router may be what broke. */}
          <a href="/" className="btn btn--ghost">
            {t('appError.home')}
          </a>
        </div>
      </Callout>
    </main>
  )
}
