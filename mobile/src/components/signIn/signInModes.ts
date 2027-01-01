import { type MessageKey, type SignInMode } from '../../shared'
import { type SceneName } from '../brand/sceneArt'

/** How big the hero is: create account has the longer form, so its scene and Pin are smaller. */
export type HeroSize = { height: number; pinWidth: number }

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
    scene: 'signIn',
    hero: { height: 275, pinWidth: 138 },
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
    scene: 'signIn',
    hero: { height: 190, pinWidth: 96 },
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
