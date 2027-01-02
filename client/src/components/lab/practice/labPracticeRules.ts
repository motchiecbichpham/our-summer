// The lab page's pure parts (docs/specs/experiment-practice.md): the first phase, when the guess comes first, which
// reaction plays, the 3D bench view, the 2D bench list, the item menu labels and a What if's session. No React, so
// the web's LabPractice and the mobile app's lab screen share them (see mobile/src/shared/index.ts).
import {
  type LabFact,
  type LabGoal,
  type LabItem,
  type LabLearning,
  type LabProgress,
  type LabRef,
  type LabSession,
  type LabSpot,
  type WhatIfView,
} from '../../../api/types'
import { type Translate } from '../../../i18n/languages'
import { type MessageKey } from '../../../i18n/messages'
import { GAS_EFFECTS, isBenchSolid, type BenchView } from '../../../three/lab/benchTypes'
import {
  addActionFor,
  addsIn,
  allRefs,
  contentsOf,
  hasRole,
  isPlaced,
  isSpot,
  isWrong,
  itemOf,
  leadReaction,
  occupantOf,
  onShelf,
  parseRef,
  placedWith,
  refKey,
  tintOf,
  totalIn,
  whatIfRules,
  type LabIntent,
  type LabModel,
  type MenuAction,
  type ReactionState,
} from './labBench'
import { type LabText } from './labText'

export type LabPhase = 'intro' | 'restart' | 'guess' | 'playing' | 'finishing' | 'explain' | 'done'

/** A shelf tile: how many are left on the shelf (a substance never runs out), and whether one is on the bench. */
export type ShelfTile = { item: LabItem; left: number; inUse: boolean }

/** What the item menu tells about an item: what it is, its measure or contents, and its place. Never whether it is needed. */
export type ItemTip = {
  item: LabItem
  name: string
  measure: string | null
  contents: { text: string; wrong: boolean }[] | null
  place: string
}

/** One focusable entry of the 2D bench: an item on the bench (with its place and contents) or a free table spot. */
export type MirrorEntry = { key: string; label: string; wrong: boolean }

/** The bench's rules from a session. */
export const labModelOf = (session: Pick<LabSession, 'items' | 'start' | 'goal' | 'reactions'>): LabModel => ({
  items: session.items,
  start: session.start,
  goal: session.goal,
  reactions: session.reactions,
})

/** Where the page opens: a What if plays at once, `?again=1` asks "Start again?", a new attempt shows the intro. */
export function firstPhase(progress: LabProgress, again: boolean, whatIf: boolean): LabPhase {
  if (whatIf) return 'playing'
  if (again) return 'restart'
  if (progress.attemptFinishedAt) return 'done'
  return progress.bench === null && progress.activeSeconds === 0 ? 'intro' : 'playing'
}

/** A started, unfinished attempt reopened: "Welcome back". */
export const isWelcomeBack = (progress: LabProgress, again: boolean): boolean =>
  !again && !progress.attemptFinishedAt && (progress.bench !== null || progress.activeSeconds > 0)

export const unitsIn = (bench: LabFact[], container: LabRef, substance: string): number =>
  addsIn(bench, container).find((f) => f.subject.item === substance)?.units ?? 0

const NEAR_SPOTS: LabSpot[] = ['table-right', 'table-left', 'table-back-right', 'table-back-left', 'table-centre']

/** A free table spot for a stirrer dropped straight into a container. */
export const freeSpotNear = (bench: LabFact[]): LabSpot => NEAR_SPOTS.find((spot) => !occupantOf(bench, { spot })) ?? 'table-right'

/** The 2D bench's free spots, in reading order. */
export const MIRROR_SPOTS: LabSpot[] = ['table-left', 'table-centre', 'table-right', 'table-back-left', 'table-back-right']

/** The last goal step: the guess is asked before its first add (docs/specs/lab-learning-loop.md, FR-4). */
export const lastGoalStep = (goal: LabGoal[]): number | null => (goal.length === 0 ? null : Math.max(...goal.map((g) => g.step)))

type GuessState = { prediction: LabLearning['prediction']; guessedAttempt: number | null; attempt: number; lastStep: number | null }

/** The first add of the last step, before this attempt's guess: ask the guess first (docs/specs/lab-learning-loop.md, FR-4). */
export function guessComesFirst(model: LabModel, intent: LabIntent, { prediction, guessedAttempt, attempt, lastStep }: GuessState): boolean {
  if (intent.kind !== 'add' || !prediction || guessedAttempt === attempt) return false
  return model.goal.some(
    (g) => g.action === 'add' && g.step === lastStep && g.subject === intent.substance && g.target === intent.container.item,
  )
}

/** The item a move was about: what "Help me" is about when nothing is open. */
export const touchedItem = (intent: LabIntent): string =>
  intent.kind === 'add' ? intent.substance : intent.kind === 'place' || intent.kind === 'put_back' ? intent.item.item : intent.container.item

/**
 * The reaction to play in a container after a move. Adding more plays the same gas again weaker (reactions use up
 * their inputs). Stirring doesn't, and a result that stays (crystals, a floating egg) is never made smaller.
 */
export function reactionToPlay(
  model: LabModel, before: ReactionState | null, next: LabFact[], container: LabRef, stirred = false,
): ReactionState | null {
  const after = leadReaction(model, next, container)
  if (!after) return null
  const again = before && before.reaction === after.reaction && before.strength === after.strength
  const strength = again && !stirred && GAS_EFFECTS.includes(after.reaction.effect) ? 'weak' : after.strength
  return { ...after, strength }
}

/** What the 3D bench draws: the placed items, the containers' fill and colour, and what glows. */
export function benchViewOf(model: LabModel, bench: LabFact[], glow: string[], highlight: string | null): BenchView {
  return {
    placed: bench.flatMap((f) =>
      f.action === 'place'
        ? [
            {
              key: refKey(f.subject),
              hubDevice: itemOf(model, f.subject.item)?.hubDevice ?? f.subject.item,
              at: 'spot' in f.target ? { spot: f.target.spot } : { on: refKey(f.target) },
            },
          ]
        : [],
    ),
    containers: placedWith(model, bench, 'container').map((c) => {
      const lines = contentsOf(model, bench, c)
      return {
        key: refKey(c),
        fill: totalIn(bench, c) / (itemOf(model, c.item)?.capacity ?? 1),
        tint: tintOf(model, bench, c),
        powder: lines.length > 0 && lines.every((l) => itemOf(model, l.item)?.form === 'powder'),
        wrong: isWrong(model, bench, c),
        solids: lines.map((l) => l.item).filter(isBenchSolid),
      }
    }),
    glow,
    highlight,
  }
}

/** "Baking soda · 2 tablespoons" for each line of a container. */
export const contentLines = (model: LabModel, bench: LabFact[], container: LabRef, tx: LabText) =>
  contentsOf(model, bench, container).map((l) => ({ key: l.item, text: `${tx.name(l.item)} · ${tx.amountOf(l.item, l.units)}`, wrong: l.wrong }))

/** The 2D bench: one entry per item on the bench (place, contents, reaction), then one per free table spot. */
export function mirrorEntriesOf(model: LabModel, bench: LabFact[], tx: LabText, t: Translate): MirrorEntry[] {
  const items = allRefs(model)
    .filter((r) => isPlaced(bench, r))
    .map((r) => {
      const lines = hasRole(model, r.item, 'container') ? contentsOf(model, bench, r) : []
      const reaction = lines.length ? leadReaction(model, bench, r) : null
      const holds = lines
        .map((l) => `${tx.inline(l.item)} ${tx.amountOf(l.item, l.units)}${l.wrong ? ` (${t('labSteps.wrong')})` : ''}`)
        .join(', ')
      const state = [tx.placeOfRef(bench, r), lines.length ? t('labMirror.holds', { contents: holds }) : null, reaction ? tx.effect(reaction) : null]
        .filter(Boolean)
        .join('; ')
      return { key: refKey(r), label: t('labMirror.item', { name: tx.refName(r), state }), wrong: isWrong(model, bench, r) }
    })
  const spots = MIRROR_SPOTS.filter((spot) => !occupantOf(bench, { spot })).map((spot) => ({
    key: spot,
    label: t('labMirror.spot', { spot: t(`labSpot.${spot}` as MessageKey) }),
    wrong: false,
  }))
  return [...items, ...spots]
}

/** An item menu entry: "Scoop: Add" for an add, else the action's name. */
export function menuLabel(t: Translate, model: LabModel, ref: LabRef, id: MenuAction): string {
  if (id === 'add') return `${t(`labAction.${addActionFor(itemOf(model, ref.item)?.unit ?? null)}` as MessageKey)}: ${t('labAction.add')}`
  return t(`labAction.${id}` as MessageKey)
}

/** A place or a container to pick, by its key. */
export const targetLabel = (t: Translate, tx: LabText, key: string): string =>
  isSpot(key) ? t(`labSpot.${key}` as MessageKey) : tx.refName(parseRef(key))

/** A What if's session: the changed rules on a fresh bench, with nothing of the real attempt. */
export function whatIfSession(session: LabSession, view: WhatIfView): LabSession {
  return {
    ...whatIfRules(session, view),
    progress: { ...session.progress, bench: null, activeSeconds: 0, mistakes: 0, attemptFinishedAt: null },
  }
}

/** The names of the items a What if takes off the shelf. */
export const whatIfRemoved = (session: LabSession, view: WhatIfView): string[] =>
  [...view.remove, ...view.swap.map((x) => x.from)].map((item) => session.items.find((i) => i.slug === item)?.name ?? item)

/** "What happened?"'s first line: this attempt's guess and whether it was right, or null. */
export function guessOutcome(prediction: LabLearning['prediction'], attempt: number): { text: string; correct: boolean } | null {
  if (!prediction?.myGuess || prediction.guessedInAttempt !== attempt) return null
  const { optionId, correct } = prediction.myGuess
  return { text: prediction.options.find((o) => o.id === optionId)?.text ?? '', correct }
}

/** The item a shelf tile stands for: one still on the shelf, else the first of its kind. */
export const shelfRef = (model: LabModel, bench: LabFact[], slug: string): LabRef =>
  onShelf(model, bench, slug)[0] ?? allRefs(model).find((r) => r.item === slug) ?? { item: slug, instance: 1 }

export const shelfTilesOf = (model: LabModel, bench: LabFact[]): ShelfTile[] =>
  model.items.map((item) => ({
    item,
    left: item.roles.includes('substance') ? 1 : onShelf(model, bench, item.slug).length,
    inUse: !item.roles.includes('substance') && allRefs(model).some((r) => r.item === item.slug && isPlaced(bench, r)),
  }))

export function itemTipOf(model: LabModel, bench: LabFact[], key: string, tx: LabText, t: Translate): ItemTip | null {
  const ref = parseRef(key)
  const item = itemOf(model, ref.item)
  if (!item) return null
  return {
    item,
    name: tx.refName(ref),
    measure: item.measure ? tx.name(item.measure) : null,
    contents:
      item.roles.includes('container') && isPlaced(bench, ref)
        ? contentsOf(model, bench, ref).map((l) => ({ text: `${tx.name(l.item)} · ${tx.amountOf(l.item, l.units)}`, wrong: l.wrong }))
        : null,
    place: item.roles.includes('substance') ? t('labTip.always') : tx.placeOfRef(bench, ref),
  }
}
