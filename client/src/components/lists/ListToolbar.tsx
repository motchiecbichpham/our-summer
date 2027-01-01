import { useEffect, useState } from 'react'
import { type MessageKey, useI18n } from '../../i18n'
import {
  AGE_GROUPS,
  DIFFICULTIES,
  MAX_QUERY_LENGTH,
  filterCount,
  toggleFilter,
  withChanges,
  type ListFilterKey,
  type ListQuery,
} from '../../lib/listQuery'
import { ageGroupLabelKeys, difficultyLabelKeys } from '../caseStudies/caseStudyDisplay'
import { FilterMenu, FilterOptions, Icon, SearchField, type FilterOption, type IconName } from '../ui'

const SEARCH_DELAY_MS = 300

export type ListToolbarTexts = {
  searchLabel: MessageKey
  searchPlaceholder: MessageKey
  countOne: MessageKey
  countOther: MessageKey
}

type ListToolbarProps = {
  query: ListQuery
  slugFilter: { label: string; options: FilterOption[] | null; icon: IconName }
  texts: ListToolbarTexts
  panelId: string
  /** The number of results, under the filters; left out when the page shows it in its header. */
  count?: number | null
  onChange: (next: ListQuery, replace: boolean) => void
}

type FilterGroup = { key: ListFilterKey; icon: IconName; label: string; options: FilterOption[]; selected: string[] }

export function ListToolbar({ query, slugFilter, texts, panelId, count = null, onChange }: ListToolbarProps) {
  const { t, lang } = useI18n()
  const [text, setText] = useState(query.q)
  const [syncedQ, setSyncedQ] = useState(query.q)
  const [panelOpen, setPanelOpen] = useState(false)

  if (query.q !== syncedQ) {
    setSyncedQ(query.q)
    if (text.trim() !== query.q) setText(query.q)
  }

  const commitSearch = (value: string) => {
    const next = value.trim().slice(0, MAX_QUERY_LENGTH)
    if (next !== query.q) onChange(withChanges(query, { q: next }), true)
  }

  useEffect(() => {
    const next = text.trim()
    if (next === query.q) return
    const id = setTimeout(() => onChange(withChanges(query, { q: next }), true), SEARCH_DELAY_MS)
    return () => clearTimeout(id)
  }, [text, query, onChange])

  const groups: FilterGroup[] = [
    {
      key: 'ages',
      icon: 'cake',
      label: t('filters.age'),
      options: AGE_GROUPS.map((a) => ({ value: a, label: t(ageGroupLabelKeys[a]) })),
      selected: query.ages,
    },
    {
      key: 'difficulties',
      icon: 'sprout',
      label: t('filters.difficulty'),
      options: DIFFICULTIES.map((d) => ({ value: String(d), label: t(difficultyLabelKeys[d]) })),
      selected: query.difficulties.map(String),
    },
  ]
  if (slugFilter.options && slugFilter.options.length > 0) {
    groups.push({ key: 'slugs', icon: slugFilter.icon, label: slugFilter.label, options: slugFilter.options, selected: query.slugs })
  }

  const toggle = (key: ListFilterKey, value: string) => onChange(toggleFilter(query, key, value), false)
  const clearFilters = () => onChange(withChanges(query, { ages: [], difficulties: [], slugs: [] }), false)

  const chips = groups.flatMap((group) =>
    group.selected.map((value) => ({
      key: group.key,
      value,
      label: group.options.find((o) => o.value === value)?.label ?? value,
    })),
  )
  if (!groups.some((g) => g.key === 'slugs')) {
    chips.push(...query.slugs.map((value) => ({ key: 'slugs' as const, value, label: value })))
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
        label={t(texts.searchLabel)}
        placeholder={t(texts.searchPlaceholder)}
        clearLabel={t('cases.clearSearch')}
        maxLength={MAX_QUERY_LENGTH}
      />

      <div className="case-toolbar__filters" role="group" aria-label={t('filters.label')}>
        {groups.map((group) => (
          <FilterMenu
            key={group.key}
            icon={group.icon}
            label={group.label}
            activeLabel={withCount(group.label, group.selected.length)}
            options={group.options}
            selected={group.selected}
            onToggle={(value) => toggle(group.key, value)}
          />
        ))}
      </div>

      <div className="case-toolbar__compact">
        <button
          type="button"
          className={`control filter-menu__btn ${total > 0 ? 'is-active' : ''} ${panelOpen ? 'is-open' : ''}`.trim()}
          aria-expanded={panelOpen}
          aria-controls={panelId}
          onClick={() => setPanelOpen(!panelOpen)}
        >
          <span>{total > 0 ? withCount(t('filters.label'), total) : t('filters.label')}</span>
          <span className="filter-menu__chev">
            <Icon name="chevronDown" size={14} stroke={2.2} />
          </span>
        </button>
        {panelOpen && (
          <div id={panelId} className="filter-panel">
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

      {plural !== null && (
        <p className="case-toolbar__count" aria-live="polite">
          {t(plural === 'one' ? texts.countOne : texts.countOther, { count: count ?? 0 })}
        </p>
      )}
    </div>
  )
}
