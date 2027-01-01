import { type ExperimentSafetyNote } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { Callout, Icon } from '../../ui'

export function SafetyCallout({ notes, needsAdult }: { notes: ExperimentSafetyNote[]; needsAdult: boolean }) {
  const { t } = useI18n()
  if (notes.length === 0 && !needsAdult) return null
  return (
    <section className="case-section">
      <Callout tone="warn" title={t('experiment.safety')} icon={<Icon name="shield" size={24} stroke={2.5} />}>
        <ul className="experiment__safety">
          {needsAdult && <li className="experiment__safety-adult">{t('experiment.askAdult')}</li>}
          {notes.map((note) => (
            <li key={note.position}>{note.text}</li>
          ))}
        </ul>
      </Callout>
    </section>
  )
}
