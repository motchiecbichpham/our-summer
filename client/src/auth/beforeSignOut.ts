const hooks = new Set<() => Promise<void>>()

export function onBeforeSignOut(save: () => Promise<void>): () => void {
  hooks.add(save)
  return () => hooks.delete(save)
}

export async function runBeforeSignOut(): Promise<void> {
  await Promise.allSettled([...hooks].map((save) => save()))
}
