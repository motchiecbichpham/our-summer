import { useEffect, useState } from 'react'
import { type DeviceOption } from '../../api/types'
import { useI18n } from '../../i18n'
import {
  AGE_GROUPS,
  DIFFICULTIES,
  MAX_QUERY_LENGTH,
  filterCount,
  toggleFilter,
  withChanges,
  type ListFilterKey,
  type ListQuery,
} from '../../lib/caseStudyQuery'
import { FilterMenu, FilterOptions, Icon, SearchField, type FilterOption } from '../ui'
import { ageGroupLabelKeys, deviceKinds, difficultyLabelKeys } from './caseStudyDisplay'

const SEARCH_DELAY_MS = 300

type CaseStudyToolbarProps = {
  query: ListQuery
  /** The device catalogue, or null while loading or if it failed (the Device filter is hidden) */
  devices: DeviceOption[] | null
  /** Number of matching cases, or null while loading */
  count: number | null
  /** `replace`: update the URL without adding a history entry (used while typing) */
  onChange: (next: ListQuery, replace: boolean) => void
}

type FilterGroup = { key: ListFilterKey; label: string; options: FilterOption[]; selected: string[] }

/** Search field, filter menus, active filter chips and the result count above the case grid. */
export function CaseStudyToolbar({ query, devices, count, onChange }: CaseStudyToolbarProps) {
  const { t, lang } = useI18n()
  const [text, setText] = useState(query.q)
  const [syncedQ, setSyncedQ] = useState(query.q)
  const [panelOpen, setPanelOpen] = useState(false)

  // When the URL's search changes from outside (Back, Clear), show it in the field.
  if (query.q !== syncedQ) {
    setSyncedQ(query.q)
    if (text.trim() !== query.q) setText(query.q)
  }

  const commitSearch = (value: string) => {
    const next = value.trim().slice(0, MAX_QUERY_LENGTH)
    if (next !== query.q) onChange(withChanges(query, { q: next }), true)
  }

  // Search 300ms after the last key.
  useEffect(() => {
    const next = text.trim()
    if (next === query.q) return
    const id = setTimeout(() => onChange(withChanges(query, { q: next }), true), SEARCH_DELAY_MS)
    return () => clearTimeout(id)
  }, [text, query, onChange])

  const groups: FilterGroup[] = [
    {
      key: 'ages',
      label: t('filters.age'),
      options: AGE_GROUPS.map((a) => ({ value: a, label: t(ageGroupLabelKeys[a]) })),
      selected: query.ages,
    },
    {
      key: 'difficulties',
      label: t('filters.difficulty'),
      options: DIFFICULTIES.map((d) => ({ value: String(d), label: t(difficultyLabelKeys[d]) })),
      selected: query.difficulties.map(String),
    },
  ]
  if (devices && devices.length > 0) {
    groups.push({
      key: 'devices',
      label: t('filters.device'),
      options: devices.map((d) => ({
        value: d.slug,
        label: d.name,
        swatch: { tone: deviceKinds[d.kind].tone, symbol: deviceKinds[d.kind].symbol },
      })),
      selected: query.devices,
    })
  }

  const toggle = (key: ListFilterKey, value: string) => onChange(toggleFilter(query, key, value), false)
  const clearFilters = () => onChange(withChanges(query, { ages: [], difficulties: [], devices: [] }), false)

  // One chip per chosen value. Device names fall back to the slug until the catalogue loads.
  const chips = groups.flatMap((group) =>
    group.selected.map((value) => ({
      key: group.key,
      value,
      label: group.options.find((o) => o.value === value)?.label ?? value,
    })),
  )
  if (!groups.some((g) => g.key === 'devices')) {
    chips.push(...query.devices.map((value) => ({ key: 'devices' as const, value, label: value })))
  }

  const total = filterCount(query)
  const withCount = (label: string, n: number) => t('filters.withCount', { label, n })
  const plural = count === null ? null : new Intl.PluralRules(lang).select(count)

  return (
    <div className="case-toolbar">
      <SearchField
        value={text}
        onChange={setText}
        onSubmit={() => commitSearch(text)}
        onClear={() => {
          setText('')
          commitSearch('')
        }}
        label={t('cases.searchLabel')}
        placeholder={t('cases.searchPlaceholder')}
        clearLabel={t('cases.clearSearch')}
        maxLength={MAX_QUERY_LENGTH}
      />

      <div className="case-toolbar__filters" role="group" aria-label={t('filters.label')}>
        {groups.map((group) => (
          <FilterMenu
            key={group.key}
            label={group.label}
            activeLabel={withCount(group.label, group.selected.length)}
            options={group.options}
            selected={group.selected}
            onToggle={(value) => toggle(group.key, value)}
          />
        ))}
      </div>

      {/* Small screens: one Filters button and a stacked panel instead of the menus */}
      <div className="case-toolbar__compact">
        <button
          type="button"
          className={`control filter-menu__btn ${total > 0 ? 'is-active' : ''} ${panelOpen ? 'is-open' : ''}`.trim()}
          aria-expanded={panelOpen}
          aria-controls="case-filter-panel"
          onClick={() => setPanelOpen(!panelOpen)}
        >
          <span>{total > 0 ? withCount(t('filters.label'), total) : t('filters.label')}</span>
          <span className="filter-menu__chev">
            <Icon name="chevronDown" size={14} stroke={2.2} />
          </span>
        </button>
        {panelOpen && (
          <div id="case-filter-panel" className="filter-panel">
            {groups.map((group) => (
              <fieldset key={group.key} className="filter-panel__group">
                <legend className="filter-panel__legend">{group.label}</legend>
                <FilterOptions
                  options={group.options}
                  selected={group.selected}
                  onToggle={(value) => toggle(group.key, value)}
                />
              </fieldset>
            ))}
            <div className="filter-panel__actions">
              <button type="button" className="btn btn--ghost" onClick={clearFilters} disabled={total === 0}>
                {t('filters.clearAll')}
              </button>
              <button type="button" className="btn btn--pop" onClick={() => setPanelOpen(false)}>
                {t('filters.done')}
              </button>
            </div>
          </div>
        )}
      </div>

      {chips.length > 0 && (
        <div className="case-toolbar__chips" role="group" aria-label={t('filters.active')}>
          {chips.map((chip) => (
            <button
              key={`${chip.key}:${chip.value}`}
              type="button"
              className="pill pill--sand filter-chip"
              aria-label={t('filters.remove', { label: chip.label })}
              onClick={() => toggle(chip.key, chip.value)}
            >
              {chip.label}
              <Icon name="close" size={12} stroke={2.4} />
            </button>
          ))}
          <button type="button" className="case-toolbar__clear" onClick={clearFilters}>
            {t('filters.clearAll')}
          </button>
        </div>
      )}

      <p className="case-toolbar__count" aria-live="polite">
        {plural !== null &&
          t(plural === 'one' ? 'cases.count_one' : 'cases.count_other', { count: count ?? 0 })}
      </p>
    </div>
  )
}
