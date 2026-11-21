import { Icon } from '../ui'

/** Reserved slot for accounts. Becomes the profile menu once sign-in exists. */
export function SignInButton() {
  return (
    <button type="button" className="btn btn--ghost sign-in" title="Coming soon" aria-label="Sign in">
      <Icon name="user" />
      <span className="sign-in__label">Sign in</span>
    </button>
  )
}
