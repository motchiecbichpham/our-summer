import { useI18n, type MessageKey } from '../../i18n'
import { Card } from '../ui'
import { STAR_VALUES } from './starRules'

/** How to earn stars: the numbers come from the shared values the server awards. */
export function StarRulesCard() {
  const { t } = useI18n()
  const rows: [number, MessageKey, Record<string, number>?][] = [
    [STAR_VALUES.firstExperiment, 'achievements.rule.lab'],
    [STAR_VALUES.firstCase, 'achievements.rule.case'],
    [STAR_VALUES.clean, 'achievements.rule.clean'],
    [
      STAR_VALUES.faster,
      'achievements.rule.faster',
      { pct: Math.round((1 - STAR_VALUES.fasterShare) * 100), n: STAR_VALUES.fasterTimes },
    ],
  ]
  return (
    <Card title={t('achievements.rulesTitle')} className="star-rules">
      <ul className="star-rules__list">
        {rows.map(([stars, key, params]) => (
          <li key={key} className="star-rules__row">
            <span className="star-rules__stars">★ {stars}</span>
            <span>{t(key, params)}</span>
          </li>
        ))}
      </ul>
      <p className="star-rules__note">{t('achievements.rule.hints')}</p>
    </Card>
  )
}
