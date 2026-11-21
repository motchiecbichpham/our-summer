/** The signed-in student. Always signed out until accounts exist (see the auth spec, to come). */
export type Session = { signedIn: false } | { signedIn: true; name: string }

export function useSession(): Session {
  return { signedIn: false }
}
