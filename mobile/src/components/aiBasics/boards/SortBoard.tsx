import { useRef, useState } from 'react'
import { Pressable, Text, View, type HostInstance } from 'react-native'

import { useI18n } from '../../../i18n/useI18n'
import { aiBoard, type AiCard, type AiSortActivity } from '../../../shared'
import { type BoardProps, useReport } from './boardProps'
import { board } from './boardStyles'
import { DraggableCard } from './DraggableCard'

type Rect = { x: number; y: number; width: number; height: number }

const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.width && y >= r.y && y <= r.y + r.height

/** Sort (lessons 1, 8, 9): pick a card, then a bin; or drag it there. A wrong bin shows the card's why. */
export function SortBoard({ activity, state, onChange, readOnly }: BoardProps<AiSortActivity>) {
  const { t } = useI18n()
  const report = useReport(activity, onChange)
  const [picked, setPicked] = useState<string | null>(null)
  const bins = useRef(new Map<string, HostInstance | null>())
  // A drop lands after measuring the bins (async): it places on the latest state, never on the one it started with.
  const stateRef = useRef(state)
  stateRef.current = state
  const placedIn = (card: string) => state.placed.find((p) => p.card === card)?.bin ?? null
  const tray = activity.cards.filter((c) => placedIn(c.id) === null)
  const pickedCard = tray.find((c) => c.id === picked) ?? null

  const place = (card: string, bin: string) => {
    if (readOnly) return
    setPicked(null)
    report(aiBoard.placeCard(stateRef.current, card, bin))
  }
  const dropAt = (card: string, x: number, y: number) => {
    for (const [bin, view] of bins.current) {
      view?.measureInWindow((bx, by, width, height) => {
        if (inside({ x: bx, y: by, width, height }, x, y)) place(card, bin)
      })
    }
  }

  return (
    <View style={board.area}>
      <View style={board.section}>
        <Text role="heading" style={board.title}>
          {t('ai.sort.tray')}
        </Text>
        {tray.length === 0 ? <Text style={board.empty}>{t('ai.sort.trayEmpty')}</Text> : null}
        <View style={board.row}>
          {tray.map((card) => (
            <DraggableCard
              key={card.id}
              label={card.label}
              picked={picked === card.id}
              disabled={readOnly}
              onPick={() => setPicked(picked === card.id ? null : card.id)}
              onDrop={(x, y) => dropAt(card.id, x, y)}
            >
              <Text style={board.emoji} aria-hidden>
                {card.emoji}
              </Text>
              <Text style={board.label}>{card.label}</Text>
            </DraggableCard>
          ))}
        </View>
        <Text accessibilityLiveRegion="polite" style={board.hint}>
          {pickedCard ? t('ai.sort.pickBin', { card: pickedCard.label }) : tray.length > 0 ? t('ai.sort.pickCard') : ''}
        </Text>
      </View>
      {activity.bins.map((bin) => (
        <View key={bin.id} ref={(view) => void bins.current.set(bin.id, view)} style={[board.section, board.tile, board.stack]}>
          <Text role="heading" style={board.strong}>
            {bin.label}
          </Text>
          <Pressable
            role="button"
            accessibilityLabel={`${bin.label}: ${t('ai.sort.putHere')}`}
            accessibilityState={{ disabled: readOnly || !pickedCard }}
            disabled={readOnly || !pickedCard}
            onPress={() => pickedCard && place(pickedCard.id, bin.id)}
            style={[board.tile, readOnly || !pickedCard ? board.disabled : null]}
          >
            <Text style={board.strong}>{t('ai.sort.putHere')}</Text>
          </Pressable>
          {state.placed
            .filter((p) => p.bin === bin.id)
            .flatMap((p) => activity.cards.filter((c) => c.id === p.card))
            .map((card) => (
              <Placed key={card.id} card={card} right={card.bin === bin.id} readOnly={readOnly} onTakeOut={() => report(aiBoard.takeOut(state, card.id))} />
            ))}
        </View>
      ))}
    </View>
  )
}

type PlacedProps = { card: AiCard; right: boolean; readOnly: boolean; onTakeOut: () => void }

function Placed({ card, right, readOnly, onTakeOut }: PlacedProps) {
  const { t } = useI18n()
  return (
    <View style={[board.section, board.tile, right ? board.right : board.wrong, board.stack]}>
      <Text style={board.label} accessibilityLabel={`${card.label}, ${t(right ? 'ai.right' : 'ai.wrong')}`}>
        {right ? '✓' : '✕'} {card.emoji} {card.label}
      </Text>
      {right ? null : <Text style={board.wrongText}>{card.why}</Text>}
      {readOnly ? null : (
        <Pressable role="button" accessibilityLabel={`${t('ai.sort.takeOut')}: ${card.label}`} onPress={onTakeOut} style={board.tile}>
          <Text style={board.strong}>{t('ai.sort.takeOut')}</Text>
        </Pressable>
      )}
    </View>
  )
}
