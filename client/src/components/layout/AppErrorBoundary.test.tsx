import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { I18nProvider } from '../../i18n'
import { AppErrorBoundary, AppErrorFallback } from './AppErrorBoundary'

afterEach(() => vi.restoreAllMocks())

describe('AppErrorFallback', () => {
  it('explains the crash as an alert and offers a reload and a way back to the start', () => {
    const html = renderToStaticMarkup(
      <I18nProvider>
        <AppErrorFallback />
      </I18nProvider>,
    )
    expect(html).toContain('role="alert"')
    expect(html).toContain('Something went wrong')
    expect(html).toContain('This page stopped working.')
    expect(html).toContain('Reload the page</button>')
    expect(html).toContain('<a href="/" class="btn btn--ghost">Go to the start</a>')
  })
})

describe('AppErrorBoundary', () => {
  it('renders its children until something below it throws', () => {
    const html = renderToStaticMarkup(
      <AppErrorBoundary>
        <p>page</p>
      </AppErrorBoundary>,
    )
    expect(html).toBe('<p>page</p>')
  })

  it('switches to the fallback once a render error is caught', () => {
    expect(AppErrorBoundary.getDerivedStateFromError()).toEqual({ failed: true })

    const boundary = new AppErrorBoundary({ children: <p>page</p> })
    boundary.state = { failed: true }
    const html = renderToStaticMarkup(<I18nProvider>{boundary.render()}</I18nProvider>)

    expect(html).not.toContain('<p>page</p>')
    expect(html).toContain('Something went wrong')
  })

  it('logs the error with the component stack', () => {
    const log = vi.spyOn(console, 'error').mockImplementation(() => {})
    const err = new Error('boom')

    new AppErrorBoundary({ children: null }).componentDidCatch(err, { componentStack: '\n    at Mission' })

    expect(log).toHaveBeenCalledWith('The page crashed', err, '\n    at Mission')
  })
})
