import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import { I18nProvider } from '../../i18n'
import { ToastList } from './Toast'

const render = (toasts: Parameters<typeof ToastList>[0]['toasts']) =>
  renderToStaticMarkup(
    <I18nProvider>
      <ToastList toasts={toasts} onDismiss={() => {}} />
    </I18nProvider>,
  )

describe('ToastList', () => {
  it('keeps an empty live region so later notifications are announced', () => {
    expect(render([])).toBe('<div class="notifications" aria-live="polite"></div>')
  })

  it('shows a success as a status and an error as an alert, with its detail', () => {
    const html = render([
      { id: 1, tone: 'success', title: 'Rainbow milk was created' },
      { id: 2, tone: 'error', title: "Couldn't save Rainbow milk", detail: 'The name is too long' },
    ])
    expect(html).toContain('class="notification notification--success" role="status"')
    expect(html).toContain('Rainbow milk was created')
    expect(html).toContain('class="notification notification--error" role="alert"')
    expect(html).toContain('<p class="notification__detail">The name is too long</p>')
    expect(html.match(/aria-label="Dismiss"/g)).toHaveLength(2)
  })
})
