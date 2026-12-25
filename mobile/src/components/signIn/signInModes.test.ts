import { signInModeView } from './signInModes'

describe('signInModeView (T-1)', () => {
  it('sign-in: the rainbow, Pin says hi again, no profile fields, Forgot shows, the link goes to create account', () => {
    expect(signInModeView('sign-in')).toEqual({
      scene: 'rainbow',
      hero: { height: 260, pinWidth: 130 },
      bubbleKey: 'mobile.signin.bubbleIn',
      titleKey: 'signin.welcome',
      subtitleKey: 'signin.welcomeBody',
      asksProfile: false,
      showsForgot: true,
      switchLeadKey: 'mobile.signin.newHere',
      switchActionKey: 'start.createAccount',
      switchTo: 'sign-up',
    })
  })

  it('create account: a smaller meadow, Pin introduces itself, asks nickname and age, the link goes back to sign-in', () => {
    expect(signInModeView('sign-up')).toEqual({
      scene: 'meadow',
      hero: { height: 180, pinWidth: 96 },
      bubbleKey: 'mobile.signin.bubbleUp',
      titleKey: 'signin.startTitle',
      subtitleKey: 'signin.startBody',
      asksProfile: true,
      showsForgot: false,
      switchLeadKey: 'mobile.signin.haveAccount',
      switchActionKey: 'start.signIn',
      switchTo: 'sign-in',
    })
  })
})
