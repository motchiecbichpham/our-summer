import { type ReactNode } from 'react'
import { Text } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type MessageKey } from '../../shared'
import { text } from '../../theme/text'
import { Grid } from '../layout'

type CountedGridProps = {
  /** All there is, also what is not loaded yet. */
  total: number
  countOne: MessageKey
  countOther: MessageKey
  columns?: number
  children: ReactNode
}

/** A list's count ("4 experiments"), then its cards side by side. */
export function CountedGrid({ total, countOne, countOther, columns = 1, children }: CountedGridProps) {
  const { t, lang } = useI18n()
  const count = new Intl.PluralRules(lang).select(total) === 'one' ? countOne : countOther
  return (
    <>
      <Text role="heading" accessibilityLiveRegion="polite" style={text.heading}>
        {t(count, { count: total })}
      </Text>
      <Grid columns={columns}>{children}</Grid>
    </>
  )
}
