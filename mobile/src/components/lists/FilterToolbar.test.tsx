import { fireEvent, render, screen } from '@testing-library/react-native'

import { I18nProvider } from '../../i18n/I18nProvider'
import { FilterToolbar, type FilterToolbarLabels } from './FilterToolbar'
import { NO_FILTERS, type FilteredListApi, type ListFilters } from './useFilteredList'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LABELS: FilterToolbarLabels = { searchLabel: 'lab.searchLabel', searchPlaceholder: 'lab.searchPlaceholder', optionsLabel: 'filters.material', optionsIcon: 'material' }

const fakeApi = (filters: Partial<ListFilters> = {}, searchText = ''): FilteredListApi<unknown, { slug: string; name: string }> => ({
  state: { kind: 'loading' },
  filters: { ...NO_FILTERS, ...filters },
  searchText,
  setSearchText: jest.fn(),
  options: null,
  toggle: jest.fn(),
  clearFilters: jest.fn(),
  clearAll: jest.fn(),
  loadMore: jest.fn(),
  reload: jest.fn(),
})

const mount = async (api: FilteredListApi<unknown, { slug: string; name: string }>) => {
  await render(
    <I18nProvider>
      <FilterToolbar api={api} labels={LABELS} />
    </I18nProvider>,
  )
  await screen.findByLabelText('Search experiments')
}

describe('FilterToolbar', () => {
  it('shows the search field and a folded chip per filter', async () => {
    await mount(fakeApi())
    for (const name of ['Age group', 'Difficulty']) expect(screen.getByRole('button', { name })).toBeCollapsed()
    expect(screen.queryByRole('button', { name: 'Beginner' })).toBeNull()
    // The list's own options are not there yet, so neither is their chip.
    expect(screen.queryByRole('button', { name: 'Material' })).toBeNull()
  })

  it('unfolds one filter at a time and toggles its options', async () => {
    const api = { ...fakeApi(), options: [{ slug: 'vinegar', name: 'Vinegar' }] }
    await mount(api)
    await fireEvent.press(screen.getByRole('button', { name: 'Difficulty' }))
    expect(screen.getByRole('button', { name: 'Difficulty' })).toBeExpanded()
    await fireEvent.press(screen.getByRole('button', { name: 'Beginner' }))
    expect(api.toggle).toHaveBeenCalledWith('difficulties', 1)

    await fireEvent.press(screen.getByRole('button', { name: 'Material' }))
    expect(screen.queryByRole('button', { name: 'Beginner' })).toBeNull()
    await fireEvent.press(screen.getByRole('button', { name: 'Vinegar' }))
    expect(api.toggle).toHaveBeenCalledWith('options', 'vinegar')

    await fireEvent.press(screen.getByRole('button', { name: 'Material' }))
    expect(screen.queryByRole('button', { name: 'Vinegar' })).toBeNull()
  })

  it('counts a filter’s chosen options on its chip, and clears them', async () => {
    const api = fakeApi({ difficulties: [1, 2] })
    await mount(api)
    expect(screen.getByRole('button', { name: /^Difficulty.*2/ })).toBeSelected()
    await fireEvent.press(screen.getByRole('button', { name: 'Clear all' }))
    expect(api.clearFilters).toHaveBeenCalledTimes(1)
  })

  it('offers no clearing for a search alone', async () => {
    await mount(fakeApi({ q: 'foam' }, 'foam'))
    expect(screen.queryByRole('button', { name: 'Clear all' })).toBeNull()
  })
})
