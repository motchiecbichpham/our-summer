import { useCallback } from 'react'

import {
  aiRules,
  type AiActivity,
  type AiNextWordActivity,
  type AiNextWordState,
  type AiPixelsActivity,
  type AiPixelsState,
  type AiSequenceActivity,
  type AiSequenceState,
  type AiSortActivity,
  type AiSortState,
  type AiState,
  type AiTrainActivity,
  type AiTrainState,
} from '../../../shared'

/** The state each activity's board plays. */
export type StateOf<A extends AiActivity> = A extends AiSortActivity
  ? AiSortState
  : A extends AiTrainActivity
    ? AiTrainState
    : A extends AiSequenceActivity
      ? AiSequenceState
      : A extends AiPixelsActivity
        ? AiPixelsState
        : A extends AiNextWordActivity
          ? AiNextWordState
          : AiState

export type BoardProps<A extends AiActivity> = {
  activity: A
  state: StateOf<A>
  /** Every change, with whether it finishes the lesson by the shared rules (BR-2). */
  onChange: (next: AiState, done: boolean) => void
  /** A What if's run, or a finished attempt: shown, not played. */
  readOnly: boolean
}

/** The board's one way to report a change: the next state and whether `aiRules.isDone` says it is done. */
export function useReport(activity: AiActivity, onChange: BoardProps<AiActivity>['onChange']): (next: AiState) => void {
  return useCallback((next: AiState) => onChange(next, aiRules.isDone(next, activity)), [activity, onChange])
}
