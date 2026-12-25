import { type MessageKey, type SignInMode } from '../../shared'
import { type SceneName } from '../brand/sceneArt'
import { type HeroSize } from './PinHero'

/** What changes on the one sign-in screen between its two modes (docs/specs/mobile-splash-login-home.md). */
export type SignInModeView = {
  /** The scene behind Pin, and how much of the screen it takes (below the status bar). */
  scene: SceneName
  hero: HeroSize
  /** Pin's speech bubble. */
  bubbleKey: MessageKey
  titleKey: MessageKey
  subtitleKey: MessageKey
  /** Create account asks the nickname and age range too, and shows the privacy line. */
  asksProfile: boolean
  /** "Forgot?" belongs to sign-in only. */
  showsForgot: boolean
  /** The bottom link: a lead-in, then the action that switches to `switchTo`. */
  switchLeadKey: MessageKey
  switchActionKey: MessageKey
  switchTo: SignInMode
}

const VIEWS: Record<SignInMode, SignInModeView> = {
  'sign-in': {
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
  },
  'sign-up': {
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
  },
}

export function signInModeView(mode: SignInMode): SignInModeView {
  return VIEWS[mode]
}
