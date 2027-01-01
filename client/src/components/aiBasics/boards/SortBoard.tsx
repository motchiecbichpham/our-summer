import { useState, type DragEvent } from 'react'
import { type AiSortActivity, type AiSortState } from '../../../api/types'
import { useI18n } from '../../../i18n'
import { placeCard, takeOut } from '../aiBoard'

type SortBoardProps = {
  activity: AiSortActivity
  state: AiSortState
  onChange: (next: AiSortState) => void
  readOnly: boolean
}

const DRAG_TYPE = 'text/plain'
const BIN_TONES = ['sky', 'purple', 'sun', 'green'] as const

/** Sort (lessons 1, 8, 9): pick a card on the tray, then a bin; or drag it there. A wrong bin shows the card's why. */
export function SortBoard({ activity, state, onChange, readOnly }: SortBoardProps) {
  const { t } = useI18n()
  const [picked, setPicked] = useState<string | null>(null)
  const placedIn = (card: string) => state.placed.find((p) => p.card === card)?.bin ?? null
  const tray = activity.cards.filter((c) => placedIn(c.id) === null)
  const pickedCard = activity.cards.find((c) => c.id === picked && placedIn(c.id) === null) ?? null

  const drop = (bin: string, card: string | null) => {
    if (readOnly || !card) return
    setPicked(null)
    onChange(placeCard(state, card, bin))
  }
  const onDrop = (bin: string) => (e: DragEvent<HTMLElement>) => {
    e.preventDefault()
    drop(bin, e.dataTransfer.getData(DRAG_TYPE) || null)
  }

  return (
    <div className="ai-sort">
      <section className="ai-sort__tray" aria-label={t('ai.sort.tray')}>
        {tray.length === 0 ? (
          <p className="ai-board__empty">{t('ai.sort.trayEmpty')}</p>
        ) : (
          <ul className="ai-sort__cards">
            {tray.map((card) => (
              <li key={card.id}>
                <button
                  type="button"
                  className={`ai-card ${picked === card.id ? 'is-picked' : ''}`.trim()}
                  aria-pressed={picked === card.id}
                  disabled={readOnly}
                  draggable={!readOnly}
                  onDragStart={(e) => e.dataTransfer.setData(DRAG_TYPE, card.id)}
                  onClick={() => setPicked(picked === card.id ? null : card.id)}
                >
                  <span className="ai-card__emoji" aria-hidden="true">{card.emoji}</span>
                  <span className="ai-card__label">{card.label}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
        <p className="ai-board__hint" aria-live="polite">
          {pickedCard ? t('ai.sort.pickBin', { card: pickedCard.label }) : tray.length > 0 ? t('ai.sort.pickCard') : ''}
        </p>
      </section>

      <div className="ai-sort__bins">
        {activity.bins.map((bin, i) => {
          const cards = state.placed
            .filter((p) => p.bin === bin.id)
            .flatMap((p) => activity.cards.filter((c) => c.id === p.card))
          return (
            <section key={bin.id} className={`ai-bin ai-bin--${BIN_TONES[i % BIN_TONES.length]}`} onDragOver={(e) => e.preventDefault()} onDrop={onDrop(bin.id)}>
              <h3 className="ai-bin__title">{bin.label}</h3>
              <p className="ai-bin__means">{bin.means}</p>
              <button
                type="button"
                className="ai-bin__put"
                disabled={readOnly || !pickedCard}
                onClick={() => drop(bin.id, pickedCard?.id ?? null)}
              >
                {t('ai.sort.putHere')}
              </button>
              <ul className="ai-bin__cards">
                {cards.map((card) => {
                  const right = card.bin === bin.id
                  return (
                    <li key={card.id} className={`ai-placed ${right ? 'is-right' : 'is-wrong'}`}>
                      <span className="ai-placed__mark" aria-hidden="true">{right ? '✓' : '✕'}</span>
                      <span className="ai-placed__emoji" aria-hidden="true">{card.emoji}</span>
                      <span className="ai-placed__text">
                        <span className="ai-placed__label">{card.label}</span>
                        <span className="visually-hidden">{right ? t('ai.right') : t('ai.wrong')}</span>
                        {!right && <span className="ai-placed__why">{card.why}</span>}
                      </span>
                      {!readOnly && (
                        <button type="button" className="ai-placed__out" onClick={() => onChange(takeOut(state, card.id))}>
                          {t('ai.sort.takeOut')}
                        </button>
                      )}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </div>
  )
}
