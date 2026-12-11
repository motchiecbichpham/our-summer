// Intl polyfills for Hermes, loaded once by the root layout before any screen. The shared relativeTime
// (client/src/components/practice/practiceDisplay.ts) builds an Intl.RelativeTimeFormat during render on Practice and
// Achievements; Hermes may not have it. The polyfill needs Intl.PluralRules (also used by the lab list's step count),
// so that one is filled first, the same way. Each is loaded, with its en / fr / vi data, only when it's missing.
import { shouldPolyfill as needsPluralRules } from '@formatjs/intl-pluralrules/should-polyfill.js'
import { shouldPolyfill as needsRelativeTime } from '@formatjs/intl-relativetimeformat/should-polyfill.js'

if (needsPluralRules('en')) {
  require('@formatjs/intl-pluralrules/polyfill-force.js')
  require('@formatjs/intl-pluralrules/locale-data/en.js')
  require('@formatjs/intl-pluralrules/locale-data/fr.js')
  require('@formatjs/intl-pluralrules/locale-data/vi.js')
}

if (needsRelativeTime('en')) {
  require('@formatjs/intl-relativetimeformat/polyfill-force.js')
  require('@formatjs/intl-relativetimeformat/locale-data/en.js')
  require('@formatjs/intl-relativetimeformat/locale-data/fr.js')
  require('@formatjs/intl-relativetimeformat/locale-data/vi.js')
}
