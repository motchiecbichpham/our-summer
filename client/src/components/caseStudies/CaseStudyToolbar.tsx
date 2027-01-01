import { type DeviceOption } from '../../api/types'
import { useI18n } from '../../i18n'
import { type ListQuery } from './caseStudyQuery'
import { ListToolbar, type ListToolbarTexts } from '../lists/ListToolbar'
import { deviceKinds } from './caseStudyDisplay'

const texts: ListToolbarTexts = {
  searchLabel: 'cases.searchLabel',
  searchPlaceholder: 'cases.searchPlaceholder',
  countOne: 'cases.count_one',
  countOther: 'cases.count_other',
}

type CaseStudyToolbarProps = {
  query: ListQuery
  devices: DeviceOption[] | null
  count: number | null
  onChange: (next: ListQuery, replace: boolean) => void
}

export function CaseStudyToolbar({ query, devices, count, onChange }: CaseStudyToolbarProps) {
  const { t } = useI18n()
  const options =
    devices?.map((d) => ({
      value: d.slug,
      label: d.name,
      swatch: { tone: deviceKinds[d.kind].tone, symbol: deviceKinds[d.kind].symbol },
    })) ?? null

  return (
    <ListToolbar
      query={query}
      slugFilter={{ label: t('filters.device'), options, icon: 'chip' }}
      texts={texts}
      panelId="case-filter-panel"
      count={count}
      onChange={onChange}
    />
  )
}
