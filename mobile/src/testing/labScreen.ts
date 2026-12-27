// Opens the lab practice screen against the fake API, with the scene (WebView mock) ready to drive.
import { act, fireEvent, screen, waitFor, within } from 'expo-router/testing-library'

import {
  benchViewOf,
  labModelOf,
  translatorFor,
  type BenchView,
  type LabFact,
  type LabProgress,
  type LabRef,
  type LabSession,
  type ToScene,
} from '../shared'
import { installFakeApi, json, student, type Routes } from './fakeApi'
import { trayHubDetail, volcanoHubDevices, volcanoProgress, volcanoSession } from './labSessionFixtures'
import { openApp, storeToken } from './renderApp'
import { fromScene, scene, sentOf } from './scene'

export const SLUG = 'mini-volcano'
const BASE = `/api/lab-practice/${SLUG}`
export const SESSION = `GET ${BASE}/session`
export const SAVE = `POST ${BASE}/session/bench`
export const RESTART = `POST ${BASE}/session/restart`
export const PREDICTION = `POST /api/experiments/${SLUG}/prediction`
export const WHAT_IF = (id: string) => `POST ${BASE}/what-ifs/${id}`
export const SETTINGS = 'PATCH /api/practice/settings'
const STARTED = json(200, { status: 'in_progress', startedAt: '2026-12-09T10:00:00.000Z', lastOpenedAt: '2026-12-09T10:00:00.000Z', finishedAt: null })
const NOT_FOUND = json(404, { error: { code: 'not_found', message: 'nope', details: [] } })

export const tray: LabRef = { item: 'tray', instance: 1 }
export const bottle: LabRef = { item: 'bottle-or-cup', instance: 1 }
export const spoon: LabRef = { item: 'tablespoon', instance: 1 }

/** The tray in the middle, the bottle on it and the spoon on the right. */
export const SET_UP: LabFact[] = [
  { action: 'place', subject: tray, target: { spot: 'table-centre' } },
  { action: 'place', subject: bottle, target: tray },
  { action: 'place', subject: spoon, target: { spot: 'table-right' } },
]

export const add = (item: string, units: number, seq: number): LabFact => ({ action: 'add', subject: { item }, target: bottle, units, seq })

/** The hub objects the bench draws: the tray answers, the others are left out (as the web does on a failure). */
const hubRoutes = (): Routes =>
  Object.fromEntries(volcanoHubDevices.map((slug) => [`GET /api/device-hub/${slug}`, slug === 'tray' ? json(200, trayHubDetail()) : NOT_FOUND]))

/** Saves answered with the next version; the `doneOn`-th one finishes the attempt. */
export function saves(from: number, doneOn = Infinity): () => ReturnType<typeof json> {
  let version = from
  let count = 0
  return () => {
    version += 1
    count += 1
    const done = count === doneOn
    const progress = volcanoProgress({
      benchVersion: version,
      activeSeconds: 60,
      attemptFinishedAt: done ? '2026-12-09T10:05:00.000Z' : null,
      status: done ? 'finished' : 'in_progress',
    })
    return json(200, { progress, done })
  }
}

export async function openLab(session: LabSession, routes: Routes = {}, path = `/chemistry-lab/${SLUG}/practice`) {
  await storeToken()
  const fetchMock = installFakeApi({
    'GET /api/auth/me': json(200, { user: student() }),
    [`POST ${BASE}/start`]: STARTED,
    [SESSION]: json(200, session),
    [`POST ${BASE}/session/tick`]: json(200, { activeSeconds: session.progress.activeSeconds, benchVersion: session.progress.benchVersion }),
    ...hubRoutes(),
    ...routes,
  })
  await openApp(path)
  return fetchMock
}

export const sessionWith = (bench: LabFact[] | null, changes: Partial<LabProgress> = {}) =>
  volcanoSession({ progress: volcanoProgress({ bench, benchVersion: bench ? 3 : 0, activeSeconds: bench ? 30 : 0, ...changes }) })

/** The page loads and the scene mounts: the app sent setup, the scene says ready. */
export async function sceneReady() {
  await act(async () => scene.load())
  await waitFor(() => expect(sentOf('setup')).toHaveLength(1))
  await act(async () => fromScene({ type: 'ready' }))
}

export const lastBench = (): BenchView | undefined => sentOf<Extract<ToScene, { type: 'bench' }>>('bench').at(-1)?.bench

export const viewOf = (session: LabSession, bench: LabFact[]) => benchViewOf(labModelOf(session), bench, [], null)

export const pressIn = async (testID: string, name: string) =>
  fireEvent.press(within(screen.getByTestId(testID)).getByRole('button', { name }))

/** The light bulb over the bench: its popup has Pin's lines, or the last move's feedback. */
export const openSuggestion = async () => fireEvent.press(screen.getByRole('button', { name: translatorFor('en')('mobile.lab.suggestion') }))

/** Shelf item, then an action, then a target (if any). */
export async function fromShelf(item: string, action: string, target?: string) {
  await pressIn('lab-shelf', item)
  await pressIn('item-sheet', action)
  if (target) await pressIn('item-sheet', target)
}

export const bodiesOf = (fetchMock: jest.Mock, route: string): unknown[] =>
  fetchMock.mock.calls
    .filter(([url, init]) => `${init?.method ?? 'GET'} ${String(url).split('?')[0].replace('http://api.test:3001', '')}` === route)
    .map(([, init]) => JSON.parse(String(init?.body)) as unknown)
