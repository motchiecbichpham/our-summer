import { renderToStaticMarkup } from 'react-dom/server'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { type HubDraft, type HubDraftResult } from '../../api/types'
import { SessionContext, type SessionContextValue } from '../../auth/sessionContext'
import { I18nProvider } from '../../i18n'
import { applyDraftEvent, draftView, type DraftView } from '../../lib/hubDraft'
import { baseDraft } from '../../lib/hubDraft.fixture'
import { ToastProvider } from '../ui'
import { HubDraftDialog } from './HubDraftDialog'
import { HubDraftView } from './HubDraftView'

const result: HubDraftResult = {
  slug: 'dht22',
  shelf: 'iot',
  category: 'senses',
  name: 'DHT22',
  role: 'Air temperature and humidity',
  modelledOn: 'DHT22 / AM2302 in a header socket',
  model: { parts: [] },
  translations: {
    fr: { name: 'DHT22', role: 'Température et humidité de l’air', modelled_on: 'DHT22 / AM2302 sur support' },
    vi: { name: 'DHT22', role: 'Nhiệt độ và độ ẩm không khí', modelled_on: 'DHT22 / AM2302 cắm đế' },
  },
  assumptions: [
    { text: 'Grille has 7 slots', unverified: false },
    { text: 'NC pin is not connected', unverified: true },
  ],
  sim: { archetype: 'digital_sensor', pins: ['VCC', 'DATA', 'NC', 'GND'], behaviour: ['SENSE'], source: 'https://example.com/am2302.pdf' },
}

const render = (view: DraftView) =>
  renderToStaticMarkup(
    <MemoryRouter>
      <I18nProvider>
        <HubDraftView
          view={view}
          connectionLost={false}
          busy={null}
          problems={[]}
          onComment={async () => true}
          onConfirm={() => {}}
          onDiscard={() => {}}
          onRetry={() => {}}
        />
      </I18nProvider>
    </MemoryRouter>,
  )

const draft = (changes: Partial<HubDraft>) => draftView({ ...baseDraft, ...changes })

describe('HubDraftView', () => {
  it('shows the steps while designing, with the current one and its detail', () => {
    const view = applyDraftEvent(draft({}), { type: 'progress', step: 'researching', detail: 'https://example.com/am2302.pdf' })
    const html = render(view)
    expect(html).toContain('The agent is designing DHT22')
    expect(html).toContain('class="hub-draft__step hub-draft__step--current" aria-current="step"')
    expect(html).toContain('<span class="hub-draft__step-detail">https://example.com/am2302.pdf</span>')
    expect(html).not.toContain('Confirm and add to the Hub')
    expect(render(draft({}))).toContain('Starting the agent…')
  })

  it('shows a ready design: catalogue in 3 languages, sim, assumptions with unverified ones marked, and the actions', () => {
    const html = render(draft({ status: 'ready', slug: 'dht22', result, rounds: [{ comment: 'Finer grille', at: '2026-11-27T09:00:00.000Z' }] }))
    expect(html).toContain('hub-stage')
    expect(html).toContain('Nhiệt độ và độ ẩm không khí')
    expect(html).toContain('VCC, DATA, NC, GND')
    expect(html).toContain('href="https://example.com/am2302.pdf"')
    expect(html).toContain('<li class="is-unverified"><span class="hub-draft__flag">Unverified</span>NC pin is not connected</li>')
    expect(html).toContain('<li>Grille has 7 slots</li>')
    expect(html).toContain('<li>Finer grille</li>')
    expect(html).toContain('Send comment')
    expect(html).toContain('Confirm and add to the Hub')
    expect(html).toContain('Discard')
  })

  it('lets the admin answer when the agent declined, but only retry a broken run', () => {
    const declined = render(draft({ status: 'failed', failure: 'agent', error: 'too vague: which sensor?' }))
    expect(declined).toContain('The agent needs more from you')
    expect(declined).toContain('too vague: which sensor?')
    expect(declined).toContain('Your answer')
    expect(declined).toContain('Retry')

    const broken = render(draft({ status: 'failed', failure: 'run', error: 'The server restarted during the design' }))
    expect(broken).toContain('The design stopped')
    expect(broken).toContain('Retry')
    expect(broken).not.toContain('hub-draft-comment')
  })

  it('links a confirmed draft to its Hub page, with the seed command when the file was not written', () => {
    const html = render(draft({ status: 'confirmed', slug: 'dht22', result, error: 'Run: node hub-seed.mjs …' }))
    expect(html).toContain('DHT22 is on the Hub')
    expect(html).toContain('href="/device-hub/dht22"')
    expect(html).toContain('Run: node hub-seed.mjs …')
  })
})

describe('HubDraftDialog', () => {
  const session: SessionContextValue = {
    session: { status: 'signed-in', user: { id: 1, nickname: 'Admin', email: 'admin@example.com', preferredLang: 'en', isAdmin: true, ageGroup: null, tourDoneAt: null } },
    actions: {} as SessionContextValue['actions'],
  }
  const dialog = (shelf: 'iot' | 'lab') =>
    renderToStaticMarkup(
      <SessionContext.Provider value={session}>
        <I18nProvider>
          <ToastProvider>
            <HubDraftDialog shelf={shelf} onClose={() => {}} onCreated={() => {}} />
          </ToastProvider>
        </I18nProvider>
      </SessionContext.Provider>,
    )

  it('asks for the kind, preselected from the tab, a name and a short description with limits', () => {
    const lab = dialog('lab')
    expect(lab).toContain('<input type="radio" name="hub-draft-shelf" checked="" value="lab"/>')
    expect(lab).toContain('<input type="radio" name="hub-draft-shelf" value="iot"/>')
    expect(dialog('iot')).toContain('<input type="radio" name="hub-draft-shelf" checked="" value="iot"/>')
    expect(lab).toContain('maxLength="60"')
    expect(lab).toContain('maxLength="500"')
    expect(lab).toContain('e.g. “DHT22 on a breakout board”')
    expect(lab).toContain('Start the design')
  })
})
