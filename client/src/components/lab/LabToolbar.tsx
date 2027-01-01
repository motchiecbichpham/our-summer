import { type MaterialOption } from '../../api/types'
import { useI18n } from '../../i18n'
import { type ListQuery } from '../../lib/listQuery'
import { ListToolbar, type ListToolbarTexts } from '../lists/ListToolbar'
import { materialKinds } from './labDisplay'

const texts: ListToolbarTexts = {
  searchLabel: 'lab.searchLabel',
  searchPlaceholder: 'lab.searchPlaceholder',
  countOne: 'lab.count_one',
  countOther: 'lab.count_other',
}

type LabToolbarProps = {
  query: ListQuery
  materials: MaterialOption[] | null
  onChange: (next: ListQuery, replace: boolean) => void
}

export function LabToolbar({ query, materials, onChange }: LabToolbarProps) {
  const { t } = useI18n()
  const options =
    materials?.map((m) => ({
      value: m.slug,
      label: m.name,
      swatch: { tone: materialKinds[m.kind].tone, symbol: materialKinds[m.kind].symbol },
    })) ?? null

  return (
    <ListToolbar
      query={query}
      slugFilter={{ label: t('filters.material'), options, icon: 'flask' }}
      texts={texts}
      panelId="lab-filter-panel"
      onChange={onChange}
    />
  )
}
