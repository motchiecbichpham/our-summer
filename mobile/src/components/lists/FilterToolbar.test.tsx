import { fireEvent, render, screen } from '@testing-library/react-native'

import { I18nProvider } from '../../i18n/I18nProvider'
import { FilterToolbar, type FilterToolbarLabels } from './FilterToolbar'
import { NO_FILTERS, type FilteredListApi, type ListFilters } from './useFilteredList'

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock'),
)
jest.mock('expo-localization', () => ({ getLocales: () => [{ languageCode: 'en' }] }))

const LABELS: FilterToolbarLabels = { searchLabel: 'lab.searchLabel', searchPlaceholder: 'lab.searchPlaceholder', optionsLabel: 'filters.material' }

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
  return screen.findByRole('button', { name: /^Filters/ })
}

describe('FilterToolbar', () => {
  it('starts collapsed: only the Filters button shows, not the search field or the chips', async () => {
    const toggle = await mount(fakeApi())
    expect(toggle.props.accessibilityState).toMatchObject({ expanded: false })
    expect(screen.queryByLabelText('Search experiments')).toBeNull()
    expect(screen.queryByText('Difficulty')).toBeNull()
  })

  it('opens to show the search and the filter groups, and Done closes it', async () => {
    await fireEvent.press(await mount(fakeApi()))
    expect(screen.getByLabelText('Search experiments')).toBeTruthy()
    expect(screen.getByText('Difficulty')).toBeTruthy()
    expect(screen.getByRole('button', { name: /^Filters/ }).props.accessibilityState).toMatchObject({ expanded: true })

    await fireEvent.press(screen.getByRole('button', { name: 'Done' }))
    expect(screen.queryByLabelText('Search experiments')).toBeNull()
  })

  it('is an icon button: no "Filters" text, the name is for screen readers', async () => {
    await mount(fakeApi())
    expect(screen.getAllByTestId('filters-icon', { includeHiddenElements: true }).length).toBeGreaterThan(0)
    expect(screen.queryByText('Filters')).toBeNull()
  })

  it('counts the active search and filters: in the name, and as a badge on the icon', async () => {
    await mount(fakeApi({ q: 'foam', difficulties: [1, 2] }, 'foam'))
    expect(screen.getByRole('button', { name: 'Filters · 3' })).toBeTruthy()
    expect(screen.getByTestId('filters-count', { includeHiddenElements: true })).toHaveTextContent('3')
  })
})
