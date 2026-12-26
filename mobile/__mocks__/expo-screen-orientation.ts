// In-memory stand-in for expo-screen-orientation in tests (Jest picks up a root `__mocks__` file for a package by
// itself): it records the locks asked for, and `__turn` acts as the phone being turned over.
type Listener = () => void
const listeners = new Set<Listener>()

export const OrientationLock = { PORTRAIT_UP: 3, LANDSCAPE: 5 } as const
export const lockAsync = jest.fn(async (_lock: number): Promise<void> => {})
export const addOrientationChangeListener = (listener: Listener) => {
  listeners.add(listener)
  return { remove: () => listeners.delete(listener) }
}
/** Test helpers: turn the phone, or forget the locks and listeners. */
export const __turn = () => listeners.forEach((listener) => listener())
export const __reset = () => {
  listeners.clear()
  lockAsync.mockReset()
  lockAsync.mockResolvedValue(undefined)
}
