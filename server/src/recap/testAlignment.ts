// Test helper: character timings for a narration as if spoken at a steady pace (no voice service needed).
import { type Alignment } from './timing.js'

export function steadyAlignment(text: string, secondsPerChar = 0.06): Alignment {
  const characters = [...text]
  return {
    characters,
    character_start_times_seconds: characters.map((_, i) => i * secondsPerChar),
    character_end_times_seconds: characters.map((_, i) => (i + 1) * secondsPerChar),
  }
}
