import { act, renderHook } from '@testing-library/react-native'
import { type LayoutChangeEvent } from 'react-native'

import { useBenchInView } from './useBenchInView'
import { type Sheet } from './useItemSheet'

const SCENE_TOP = 140
const menu: Sheet = { ref: { item: 'vinegar', instance: 1 }, mode: { kind: 'menu' } }

async function setUp(initialProps: { covered: boolean; sheet: Sheet | null }) {
  const scrollTo = jest.fn()
  const hook = await renderHook((props: typeof initialProps) => useBenchInView(props), { initialProps })
  hook.result.current.scrollRef.current = { scrollTo } as never
  await act(async () => hook.result.current.onSceneLayout({ nativeEvent: { layout: { y: SCENE_TOP } } } as LayoutChangeEvent))
  return { scrollTo, rerender: hook.rerender }
}

describe('useBenchInView', () => {
  it('scrolls to the bench when an item sheet opens, and at each of its steps', async () => {
    const { scrollTo, rerender } = await setUp({ covered: false, sheet: null })

    await rerender({ covered: false, sheet: menu })
    await rerender({ covered: false, sheet: { ...menu, mode: { kind: 'pick', action: 'add' } } })

    expect(scrollTo.mock.calls).toEqual([[{ y: SCENE_TOP, animated: true }], [{ y: SCENE_TOP, animated: true }]])
  })

  it('stays where the student scrolled when the sheet closes', async () => {
    const { scrollTo, rerender } = await setUp({ covered: false, sheet: menu })
    await rerender({ covered: false, sheet: null })
    expect(scrollTo).not.toHaveBeenCalled()
  })

  it('scrolls to the top when a card covers the bench', async () => {
    const { scrollTo, rerender } = await setUp({ covered: false, sheet: null })
    await rerender({ covered: true, sheet: null })
    expect(scrollTo.mock.calls).toEqual([[{ y: 0, animated: true }]])
  })
})
