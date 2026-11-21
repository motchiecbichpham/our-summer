// Work that must be saved before the session ends, e.g. the mission's unsaved time.
const hooks = new Set<() => Promise<void>>()

/** Registers a save to run before signing out. Returns the function that removes it. */
export function onBeforeSignOut(save: () => Promise<void>): () => void {
  hooks.add(save)
  return () => hooks.delete(save)
}

/** Runs every registered save; a failed one doesn't stop the sign-out. */
export async function runBeforeSignOut(): Promise<void> {
  await Promise.allSettled([...hooks].map((save) => save()))
}
