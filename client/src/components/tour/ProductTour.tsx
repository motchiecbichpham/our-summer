import {
  type CSSProperties,
  type Ref,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react'
import { createPortal } from 'react-dom'
import { useI18n } from '../../i18n'
import { Button } from '../ui'
import { type Box, placeBubble, type Placement, SPOT_PADDING } from './placement'
import { resolveSteps, type ResolvedStep } from './tourSteps'

// The Home product tour (docs/specs/product-tour.md): a spotlight over one real element at a time, with a small
// bubble next to it. The page underneath can't be clicked; Skip, Esc and the last step's button end it.

type ProductTourProps = {
  /** Called once when the tour ends with Skip, Esc or the last step's button (not on unmount). */
  onEnd: () => void
}

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const boxOf = (el: HTMLElement): Box => {
  const r = el.getBoundingClientRect()
  return { top: r.top, left: r.left, width: r.width, height: r.height }
}

export function ProductTour({ onEnd }: ProductTourProps) {
  // Resolved once, after the page under the tour is on screen (not during render, when Home's card isn't yet).
  // The page doesn't change under the dimmed overlay. Null until then.
  const [steps, setSteps] = useState<ResolvedStep[] | null>(null)
  const [index, setIndex] = useState(0)
  const [target, setTarget] = useState<Box | null>(null)
  const [placement, setPlacement] = useState<Placement | null>(null)
  const bubbleRef = useRef<HTMLDivElement>(null)
  const nextRef = useRef<HTMLButtonElement>(null)
  const endedRef = useRef(false)
  const step = steps?.[index]

  const end = useCallback(() => {
    if (endedRef.current) return
    endedRef.current = true
    onEnd()
  }, [onEnd])

  useEffect(() => {
    const frame = requestAnimationFrame(() => {
      const found = resolveSteps()
      // Nothing to show (no target on the page): end straight away.
      if (found.length === 0) end()
      else setSteps(found)
    })
    return () => cancelAnimationFrame(frame)
  }, [end])

  // Bring the step's target into view, then follow it on scroll and resize.
  useEffect(() => {
    if (!step) return
    step.target.scrollIntoView({ block: 'center', behavior: reducedMotion() ? 'auto' : 'smooth' })
    let frame = 0
    const measure = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setTarget(boxOf(step.target)))
    }
    measure()
    window.addEventListener('scroll', measure, true)
    window.addEventListener('resize', measure)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', measure, true)
      window.removeEventListener('resize', measure)
    }
  }, [step])

  // Place the bubble once its size is known.
  useLayoutEffect(() => {
    const bubble = bubbleRef.current
    if (!target || !bubble) return
    setPlacement(
      placeBubble(target, { width: bubble.offsetWidth, height: bubble.offsetHeight }, {
        width: window.innerWidth,
        height: window.innerHeight,
      }),
    )
  }, [target, index])

  // Focus Next on each step, once the bubble exists (the steps arrive a frame after mount).
  useEffect(() => {
    nextRef.current?.focus({ preventScroll: true })
  }, [index, steps])

  const total = steps?.length ?? 0
  const next = useCallback(() => (index === total - 1 ? end() : setIndex(index + 1)), [index, total, end])
  const back = useCallback(() => setIndex((i) => Math.max(0, i - 1)), [])

  // Keys work wherever focus is while the tour shows (a click on the dimmed area moves focus to the page).
  useEffect(() => {
    if (total === 0) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        end()
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        back()
      } else if (e.key === 'Tab') {
        trapTab(e, bubbleRef.current)
      }
    }
    document.addEventListener('keydown', onKeyDown)
    return () => document.removeEventListener('keydown', onKeyDown)
  }, [total, next, back, end])

  if (!steps || !step) return null

  const spot = target && {
    top: target.top - SPOT_PADDING,
    left: target.left - SPOT_PADDING,
    width: target.width + SPOT_PADDING * 2,
    height: target.height + SPOT_PADDING * 2,
  }

  return createPortal(
    <div className="tour">
      {spot && <div className="tour__spotlight" style={spot} aria-hidden="true" />}
      <TourBubble
        ref={bubbleRef}
        nextRef={nextRef}
        step={step}
        number={index + 1}
        total={steps.length}
        placement={placement}
        onSkip={end}
        onBack={back}
        onNext={next}
      />
    </div>,
    document.body,
  )
}

function trapTab(e: KeyboardEvent, bubble: HTMLElement | null) {
  const buttons = bubble ? [...bubble.querySelectorAll<HTMLElement>('button')] : []
  if (buttons.length === 0) return
  const at = buttons.indexOf(document.activeElement as HTMLElement)
  const to = e.shiftKey ? (at <= 0 ? buttons.length - 1 : at - 1) : at === buttons.length - 1 ? 0 : at + 1
  e.preventDefault()
  buttons[to].focus()
}

type TourBubbleProps = {
  ref?: Ref<HTMLDivElement>
  nextRef?: Ref<HTMLButtonElement>
  step: Pick<ResolvedStep, 'id' | 'title' | 'text'>
  number: number
  total: number
  /** Null until measured: the bubble is laid out hidden first. */
  placement: Placement | null
  onSkip: () => void
  onBack: () => void
  onNext: () => void
}

export function TourBubble({ ref, nextRef, step, number, total, placement, onSkip, onBack, onNext }: TourBubbleProps) {
  const { t } = useI18n()
  const titleId = `tour-title-${step.id}`
  const bodyId = `tour-body-${step.id}`
  const isLast = number === total
  return (
    <div
      ref={ref}
      className={`tour__bubble tour__bubble--${placement?.side ?? 'below'} ${placement ? '' : 'is-measuring'}`.trim()}
      style={
        placement
          ? ({ top: placement.top, left: placement.left, '--arrow-left': `${placement.arrowLeft}px` } as CSSProperties)
          : undefined
      }
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={bodyId}
    >
      {placement?.side !== 'bottom' && <span className="tour__arrow" aria-hidden="true" />}
      <div className="tour__head">
        <h2 id={titleId} className="eyebrow tour__title">
          {t(step.title)}
        </h2>
        <span className="tour__count">{t('tour.count', { n: number, total })}</span>
      </div>
      <p id={bodyId} className="tour__body">
        {t(step.text)}
      </p>
      <div className="tour__actions">
        <Button className="btn--small tour__skip" onClick={onSkip}>
          {t('tour.skip')}
        </Button>
        {number > 1 && (
          <Button className="btn--small" onClick={onBack}>
            {t('tour.back')}
          </Button>
        )}
        <Button ref={nextRef} variant="pop" className="btn--small" onClick={onNext}>
          {t(isLast ? 'tour.done' : 'tour.next')}
        </Button>
      </div>
    </div>
  )
}
