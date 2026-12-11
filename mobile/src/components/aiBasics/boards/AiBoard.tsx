import {
  type AiActivity,
  type AiNextWordState,
  type AiPixelsState,
  type AiSequenceState,
  type AiSortState,
  type AiTrainState,
} from '../../../shared'
import { type BoardProps } from './boardProps'
import { NextWordBoard } from './NextWordBoard'
import { PixelsBoard } from './PixelsBoard'
import { SequenceBoard } from './SequenceBoard'
import { SortBoard } from './SortBoard'
import { TrainBoard } from './TrainBoard'

/** The work area of an AI lesson, by mode (docs/specs/ai-basics.md, 4). Each board reports done by the shared rules. */
export function AiBoard({ activity, state, onChange, readOnly }: BoardProps<AiActivity>) {
  switch (activity.mode) {
    case 'sort':
      return <SortBoard activity={activity} state={state as AiSortState} onChange={onChange} readOnly={readOnly} />
    case 'train':
      return <TrainBoard activity={activity} state={state as AiTrainState} onChange={onChange} readOnly={readOnly} />
    case 'sequence':
      return <SequenceBoard activity={activity} state={state as AiSequenceState} onChange={onChange} readOnly={readOnly} />
    case 'pixels':
      return <PixelsBoard activity={activity} state={state as AiPixelsState} onChange={onChange} readOnly={readOnly} />
    case 'next-word':
      return <NextWordBoard activity={activity} state={state as AiNextWordState} onChange={onChange} readOnly={readOnly} />
  }
}
