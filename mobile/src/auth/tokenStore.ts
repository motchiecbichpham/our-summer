// The bearer token lives only in the device's secure storage (Keychain / Keystore). Never log it, never put it in
// AsyncStorage, never keep it in React state.
import * as SecureStore from 'expo-secure-store'

export const TOKEN_KEY = 'os_session'

export const tokenStore = {
  async get(): Promise<string | null> {
    try {
      return await SecureStore.getItemAsync(TOKEN_KEY)
    } catch {
      // An unreadable store counts as no token; the user signs in again.
      return null
    }
  },
  async set(token: string): Promise<void> {
    await SecureStore.setItemAsync(TOKEN_KEY, token, { keychainAccessible: SecureStore.WHEN_UNLOCKED_THIS_DEVICE_ONLY })
  },
  async clear(): Promise<void> {
    await SecureStore.deleteItemAsync(TOKEN_KEY)
  },
}

/** Clears the token but never throws: a failing store is logged (never the token) so the caller can still sign out. */
export async function clearTokenSafely(): Promise<void> {
  try {
    await tokenStore.clear()
  } catch (err) {
    console.error('Could not clear the stored session token', err instanceof Error ? err.message : err)
  }
}
