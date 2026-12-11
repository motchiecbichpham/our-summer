import { act, renderHook, waitFor } from '@testing-library/react-native'

import { useLoad } from './useLoad'

/** A reply the test settles by hand, to look at the screen while the request is in flight. */
function deferred<T>() {
  let resolve: (value: T) => void = () => {}
  let reject: (err: unknown) => void = () => {}
  const promise = new Promise<T>((res, rej) => {
    resolve = res
    reject = rej
  })
  return { promise, resolve, reject }
}

describe('useLoad', () => {
  it('keeps the last data on screen while a refresh runs, then shows the new data', async () => {
    const replies = [deferred<string>(), deferred<string>()]
    let call = 0
    const fetcher = jest.fn(() => (replies[call++] as ReturnType<typeof deferred<string>>).promise)
    const { result } = await renderHook(() => useLoad('lesson:en', fetcher))

    await act(async () => replies[0]?.resolve('first'))
    expect(result.current.load).toEqual({ kind: 'ready', data: 'first' })

    await act(async () => result.current.refresh())
    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(result.current.load).toEqual({ kind: 'ready', data: 'first' })

    await act(async () => replies[1]?.resolve('second'))
    await waitFor(() => expect(result.current.load).toEqual({ kind: 'ready', data: 'second' }))
  })

  it('keeps the last data when a refresh fails', async () => {
    const fetcher = jest.fn().mockResolvedValueOnce('first').mockRejectedValueOnce(new Error('boom'))
    const { result } = await renderHook(() => useLoad('lesson:en', fetcher))
    await waitFor(() => expect(result.current.load).toEqual({ kind: 'ready', data: 'first' }))

    await act(async () => result.current.refresh())

    expect(fetcher).toHaveBeenCalledTimes(2)
    expect(result.current.load).toEqual({ kind: 'ready', data: 'first' })
  })

  it('shows loading again for a new key', async () => {
    const fetcher = jest.fn((): Promise<string> => new Promise(() => {}))
    const { result, rerender } = await renderHook(({ key }: { key: string }) => useLoad(key, fetcher), { initialProps: { key: 'a' } })
    await rerender({ key: 'b' })
    expect(result.current.load).toEqual({ kind: 'loading' })
  })
})
