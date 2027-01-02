// The app is built with the React Compiler (app.config.ts) but Jest is not, so this compiles the hook as Metro does.
// Compiled, `refresh` once changed with every second, and the lab and AI lessons then reset their clock each time.
import { transformFileSync } from '@babel/core'
import { act, renderHook } from '@testing-library/react-native'
import { AppState } from 'react-native'

import { type useActiveTimer as UseActiveTimer } from './useActiveTimer'

const mockedState = AppState.currentState
const SAVED_SECONDS = 2
const PLAYED_SECONDS = 5

function compiledHook(): typeof UseActiveTimer {
  const result = transformFileSync(require.resolve('./useActiveTimer'), {
    caller: { name: 'metro', bundler: 'metro', platform: 'ios', supportsReactCompiler: true } as never,
  })
  const loaded: { exports: { useActiveTimer?: typeof UseActiveTimer } } = { exports: {} }
  new Function('require', 'module', 'exports', result?.code ?? '')(
    (name: string) => (name.endsWith('/shared') ? require('../../../shared') : require(name)),
    loaded,
    loaded.exports,
  )
  if (!loaded.exports.useActiveTimer) throw new Error('The compiled hook was not exported')
  return loaded.exports.useActiveTimer
}

beforeEach(() => {
  jest.useFakeTimers()
  // Jest's AppState has a mock function here.
  AppState.currentState = 'active'
})
afterEach(() => {
  AppState.currentState = mockedState
  jest.useRealTimers()
})

test('keeps refresh the same while the clock counts, when built with the React Compiler', async () => {
  const useTimer = compiledHook()
  const send = jest.fn(() => Promise.resolve())
  const { result } = await renderHook(() => useTimer(true, send))
  await act(async () => {
    result.current.timer.reset(SAVED_SECONDS)
    result.current.refresh()
  })
  const before = result.current.refresh

  await act(async () => jest.advanceTimersByTimeAsync(PLAYED_SECONDS * 1000))

  expect(result.current.seconds).toBe(SAVED_SECONDS + PLAYED_SECONDS)
  expect(result.current.refresh).toBe(before)
})
