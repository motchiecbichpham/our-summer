import { StyleSheet, Text, View } from 'react-native'

import { useI18n } from '../../i18n/useI18n'
import { type CaseStudyDetail, type MessageKey } from '../../shared'
import { fontFamily } from '../../theme/fonts'
import { tokens } from '../../theme/tokens'
import { Callout } from '../lab/Callout'
import { Cover } from '../lifeScience/Cover'
import { Pill } from '../ui'
import { CaseDevices } from './CaseDevices'
import { domains } from './caseDisplay'
import { CharacterCard, StorySection, StoryText } from './StoryParts'

/**
 * A case in the order of docs/specs/case-study-detail.md: header, the place, the people, the problem, why it matters,
 * the real world, the devices, then the mission. No start button: the case practice board is not in the app yet.
 */
export function CaseStudyDetailView({ caseStudy }: { caseStudy: CaseStudyDetail }) {
  const { t } = useI18n()
  const domain = domains[caseStudy.domain]
  const meta = [
    caseStudy.locationName,
    t('cases.minutes', { n: caseStudy.estimatedMinutes }),
    t(`ageGroup.${caseStudy.ageGroup}` as MessageKey),
    t(`difficulty.${caseStudy.difficulty}` as MessageKey),
  ].join(' · ')

  return (
    <View style={styles.main}>
      <Cover url={caseStudy.coverImage.url} alt={caseStudy.coverImage.alt} />
      <Pill label={t(domain.labelKey)} tone={domain.tone} />
      <Text style={styles.meta}>{meta}</Text>
      <Text role="heading" style={styles.title}>
        {caseStudy.name}
      </Text>
      {caseStudy.kit ? <Text style={styles.meta}>{t('cases.kit', { name: `${caseStudy.kit.maker} ${caseStudy.kit.name}` })}</Text> : null}

      <StorySection title={t('detail.place')}>
        <StoryText text={caseStudy.story.setting} />
      </StorySection>
      {caseStudy.characters.length > 0 ? (
        <StorySection title={t('detail.people')}>
          <View role="list" style={styles.people}>
            {caseStudy.characters.map((c) => (
              <CharacterCard key={c.name} character={c} />
            ))}
          </View>
        </StorySection>
      ) : null}
      <StorySection title={t('detail.problem')}>
        <StoryText text={caseStudy.story.problem} />
      </StorySection>
      <Callout tone="warn" title={t('detail.stakes')}>
        <StoryText text={caseStudy.story.stakes} />
      </Callout>
      {caseStudy.story.realWorldNote ? (
        <Callout tone="insight" title={t('detail.realWorld')}>
          <StoryText text={caseStudy.story.realWorldNote} />
        </Callout>
      ) : null}
      {caseStudy.devices.length > 0 ? (
        <StorySection title={t('detail.devices')}>
          <CaseDevices devices={caseStudy.devices} />
        </StorySection>
      ) : null}
      <StorySection title={t('detail.mission')}>
        <Text style={styles.mission}>{caseStudy.mission}</Text>
      </StorySection>
    </View>
  )
}

const styles = StyleSheet.create({
  main: { gap: tokens.space[4] },
  meta: { fontFamily: fontFamily.medium, fontSize: tokens.font.base, color: tokens.color.muted },
  title: { fontFamily: fontFamily.extraBold, fontSize: tokens.font.xl, color: tokens.color.ink },
  people: { gap: tokens.space[2] },
  mission: { fontFamily: fontFamily.medium, fontSize: tokens.font.md, color: tokens.color.ink },
})
