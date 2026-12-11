import { type AgeGroup } from '../api/types'
import { type MessageKey } from '../i18n/messages'

// Age range labels (docs/specs/home-onboarding.md, "Age range labels"). The group names reuse the lists' keys.

export const AGE_GROUPS: readonly AgeGroup[] = ['primary', 'secondary', 'high_school']

/** The button label: the ages only ("6–10"). */
export const ageButtonKeys: Record<AgeGroup, MessageKey> = {
  primary: 'age.range.primary',
  secondary: 'age.range.secondary',
  high_school: 'age.range.high_school',
}

const groupKeys: Record<AgeGroup, MessageKey> = {
  primary: 'ageGroup.primary',
  secondary: 'ageGroup.secondary',
  high_school: 'ageGroup.high_school',
}

type Translate = (key: MessageKey, values?: Record<string, string | number>) => string

/** The long label: the school and the ages ("Primary (6–10)"). */
export const ageLongLabel = (t: Translate, ageGroup: AgeGroup) =>
  t('age.long', { group: t(groupKeys[ageGroup]), range: t(ageButtonKeys[ageGroup]) })
