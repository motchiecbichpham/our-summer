import { useI18n, type MessageKey } from '../../i18n'
import { SIDES, type Angle, type Side } from '../../three/kitSlugs'

export type CloseUpView = { name: string; angle: Angle | null; spinning: boolean }

type BoardViewsProps = {
  closeUp: CloseUpView | null
  onView: (which: 'front' | 'top' | 'reset') => void
  onSide: (side: Side) => void
  onSpin: () => void
  onReset: () => void
  onBack: () => void
}

export function BoardViews({ closeUp, onView, onSide, onSpin, onReset, onBack }: BoardViewsProps) {
  const { t } = useI18n()

  if (!closeUp) {
    return (
      <div className="board__views" role="group" aria-label={t('sim.viewControls')}>
        <button type="button" className="btn btn--tool" onClick={() => onView('front')}>{t('sim.viewFront')}</button>
        <button type="button" className="btn btn--tool" onClick={() => onView('top')}>{t('sim.viewTop')}</button>
        <button type="button" className="btn btn--tool" onClick={() => onView('reset')}>{t('sim.viewReset')}</button>
      </div>
    )
  }

  return (
    <>
      <p className="board__close-up" aria-live="polite">
        <small>{t('sim.closeUp', { name: closeUp.name })}</small>
        {closeUp.angle && <b>{t(`stage.angle.${closeUp.angle}` as MessageKey)}</b>}
      </p>
      <div className="board__close-up-tools">
        <button type="button" className="btn btn--tool" aria-pressed={closeUp.spinning} onClick={onSpin}>
          {closeUp.spinning ? `⏸ ${t('stage.pause')}` : `▶ ${t('stage.spin')}`}
        </button>
        <button type="button" className="btn btn--tool" onClick={onReset}>⌖ {t('stage.reset')}</button>
        <button type="button" className="btn btn--tool" onClick={onBack}>{t('sim.closeUpBack')}</button>
      </div>
      <div className="board__views board__views--sides" role="group" aria-label={t('stage.angle')}>
        {SIDES.map((side) => (
          <button key={side} type="button" className="btn btn--tool" onClick={() => onSide(side)}>
            {t(`stage.angle.${side}` as MessageKey)}
          </button>
        ))}
        <span className="board__hint">{t('sim.closeUpHint')}</span>
      </div>
    </>
  )
}
