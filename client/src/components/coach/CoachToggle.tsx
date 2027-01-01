import { useI18n } from '../../i18n'
import { PlayTool } from '../play/PlayBar'

/** Pin, the coach, on or off: the same setting in the missions and the lab. */
export function CoachToggle({ enabled, onToggle }: { enabled: boolean; onToggle: () => void }) {
  const { t } = useI18n()
  const state = t(enabled ? 'coach.settingOn' : 'coach.settingOff')
  return (
    <PlayTool
      icon="robot"
      label={t('coach.setting')}
      aria-pressed={enabled}
      aria-label={state}
      title={state}
      onClick={onToggle}
    />
  )
}
