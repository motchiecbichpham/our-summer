// The "Remember it?" skip, kept in AsyncStorage; the rules (isSkipped, withSkip, daysUntil...) are shared with the web.
// "Skip for now" hides a due round until the next local day, on this device. Storage that fails just shows the card again.
import AsyncStorage from '@react-native-async-storage/async-storage'

import { SKIP_KEY, isSkipped, withSkip } from '../../../shared'

async function readRaw(): Promise<string | null> {
  try {
    return await AsyncStorage.getItem(SKIP_KEY)
  } catch {
    return null
  }
}

export async function skippedToday(slug: string, round: number, now: Date): Promise<boolean> {
  return isSkipped(await readRaw(), slug, round, now)
}

export async function skipToday(slug: string, round: number, now: Date): Promise<void> {
  try {
    await AsyncStorage.setItem(SKIP_KEY, withSkip(await readRaw(), slug, round, now))
  } catch {
    // Not stored: the card shows again on the next visit, which is fine.
  }
}
