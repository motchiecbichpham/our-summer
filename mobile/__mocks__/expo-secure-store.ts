// In-memory stand-in for expo-secure-store in tests (Jest picks up a root `__mocks__` file for a package by itself).
const memory = new Map<string, string>()

export const WHEN_UNLOCKED_THIS_DEVICE_ONLY = 'WHEN_UNLOCKED_THIS_DEVICE_ONLY'
export const getItemAsync = jest.fn(async (key: string) => memory.get(key) ?? null)
export const setItemAsync = jest.fn(async (key: string, value: string) => {
  memory.set(key, value)
})
export const deleteItemAsync = jest.fn(async (key: string) => {
  memory.delete(key)
})
/** Test helpers: read the whole store, or empty it. */
export const __dump = () => Object.fromEntries(memory)
export const __reset = () => memory.clear()
