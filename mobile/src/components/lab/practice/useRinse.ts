// "Empty and rinse", the one action a tap offers with the 3D bench (docs/specs/mobile-lab-landscape.md, FR-7): for a
// container on the bench with something in it, until it is used, the learner taps elsewhere, or a drag starts.
import { useCallback, useState } from 'react'

import { labRules, type LabRef } from '../../../shared'
import { type LabPlay } from './useLabPlay'

export function useRinse({ model, bench, phase, perform }: LabPlay) {
  const [tapped, setTapped] = useState<LabRef | null>(null)
  const canRinse = tapped !== null && phase === 'playing' && labRules.menuOptions(model, bench, tapped, false).some((o) => o.id === 'empty')
  const container = canRinse ? tapped : null

  const clear = useCallback(() => setTapped(null), [])
  const rinse = useCallback(() => {
    if (container) perform({ kind: 'empty', container })
    setTapped(null)
  }, [container, perform])

  return { container, offer: setTapped, clear, rinse }
}

export type Rinse = ReturnType<typeof useRinse>
