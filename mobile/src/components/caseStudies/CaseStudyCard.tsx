import { useRouter, type Href } from 'expo-router'
import { Pressable, StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { CASE_STUDIES_PATH } from '../../navigation/paths'
import { splitVisible, type CaseStudySummary } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { MIN_TOUCH_TARGET, tokens } from '../../theme/tokens'
import { Cover } from '../lifeScience/Cover'
import { Card, Pill } from '../ui'
import { deviceKinds, deviceLabel, domains } from './caseDisplay'

/** One case in the list (docs/specs/case-study-list.md, "Card"); the whole card opens it. */
export function CaseStudyCard({ caseStudy }: { caseStudy: CaseStudySummary }) {
  const { t } = useI18n()
  const router = useRouter()
  const domain = domains[caseStudy.domain]
  const { visible, hidden } = splitVisible(caseStudy.devices)

  return (
    <Pressable
      role="link"
      accessibilityLabel={caseStudy.name}
      onPress={() => router.push(`${CASE_STUDIES_PATH}/${caseStudy.slug}` as Href)}
      style={styles.press}
    >
      <Card>
        <Cover url={caseStudy.coverImage.url} alt={caseStudy.coverImage.alt} />
        <Pill label={t(domain.labelKey)} tone={domain.tone} />
        <Text style={styles.meta}>
          {caseStudy.locationName} · {t('cases.minutes', { n: caseStudy.estimatedMinutes })}
        </Text>
        <Text style={styles.name}>{caseStudy.name}</Text>
        <Text style={styles.desc} numberOfLines={3}>
          {caseStudy.shortDescription}
        </Text>
        {caseStudy.kit ? <Text style={styles.meta}>{t('cases.kit', { name: `${caseStudy.kit.maker} ${caseStudy.kit.name}` })}</Text> : null}
        {caseStudy.devices.length > 0 ? (
          <View role="list" accessibilityLabel={t('cases.devices')} style={styles.devices}>
            {visible.map((d) => (
              <View key={d.slug} role="listitem">
                <Pill label={`${deviceKinds[d.kind].symbol} ${deviceLabel(d)}`} tone={deviceKinds[d.kind].tone} />
              </View>
            ))}
            {hidden.length > 0 ? (
              <View role="listitem" accessibilityLabel={hidden.map(deviceLabel).join(', ')}>
                <Pill label={t('cases.moreDevices', { n: hidden.length })} />
              </View>
            ) : null}
          </View>
        ) : null}
      </Card>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  press: { minHeight: MIN_TOUCH_TARGET },
  name: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.lg, color: tokens.color.ink },
  desc: { fontFamily: fontFamily.regular, fontSize: tokens.font.md, color: tokens.color['ink-2'] },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
  devices: { flexDirection: 'row', flexWrap: 'wrap', gap: tokens.space[2] },
})
