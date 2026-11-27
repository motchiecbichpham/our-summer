import { useState, type ReactNode } from 'react'
import { MATERIAL_UNITS, type MaterialUnit } from '../../api/types'
import { useI18n, type MessageKey } from '../../i18n'
import {
  type CharacterRow,
  type DeviceRow,
  type EditLang,
  type MaterialRow,
  noTexts,
  rowKey,
  type TextRow,
  textRow,
} from '../../lib/adminForm'
import { Button, Icon } from '../ui'
import { TextsField } from './fields'
import { HubPicker, type HubItems } from './HubPicker'

const move = <T,>(rows: T[], from: number, to: number) => {
  if (to < 0 || to >= rows.length) return rows
  const next = [...rows]
  const [row] = next.splice(from, 1)
  next.splice(to, 0, row)
  return next
}

/** A list row's move and remove buttons. */
function RowTools({ index, count, label, onMove, onRemove }: {
  index: number
  count: number
  label: string
  onMove: (to: number) => void
  onRemove: () => void
}) {
  const { t } = useI18n()
  return (
    <div className="admin-row__tools">
      <button
        type="button"
        className="admin-row__tool"
        onClick={() => onMove(index - 1)}
        disabled={index === 0}
        aria-label={t('admin.row.up', { name: label })}
        title={t('admin.row.upShort')}
      >
        <Icon name="arrowUp" size={14} />
      </button>
      <button
        type="button"
        className="admin-row__tool"
        onClick={() => onMove(index + 1)}
        disabled={index === count - 1}
        aria-label={t('admin.row.down', { name: label })}
        title={t('admin.row.downShort')}
      >
        <Icon name="arrowDown" size={14} />
      </button>
      <button
        type="button"
        className="admin-row__tool admin-row__tool--danger"
        onClick={onRemove}
        aria-label={t('admin.row.remove', { name: label })}
        title={t('admin.row.removeShort')}
      >
        <Icon name="trash" size={14} />
      </button>
    </div>
  )
}

function ListSection({ title, hint, count, children, actions }: {
  title: string
  hint?: string
  count: number
  children: ReactNode
  actions: ReactNode
}) {
  return (
    <section className="card admin-section">
      <div className="admin-section__head">
        <h2 className="eyebrow card__title">
          {title} <span className="admin-section__count">{count}</span>
        </h2>
        {hint && <p className="admin-section__hint">{hint}</p>}
      </div>
      {children}
      <div className="admin-section__actions">{actions}</div>
    </section>
  )
}

/** The hub object's picture and name, or its slug when it isn't on the shelf. */
function HubThumb({ slug, items }: { slug: string; items: HubItems }) {
  const item = items.bySlug.get(slug)
  return (
    <div className="admin-row__thing">
      {item ? <img src={item.imageUrl} alt="" /> : <span className="admin-row__no-image" aria-hidden="true" />}
      <div>
        <p className="admin-row__name">{item?.name ?? slug}</p>
        <p className="admin-row__slug">{slug}</p>
      </div>
    </div>
  )
}

type Invalid = (field: string) => boolean

type MaterialsEditorProps = {
  rows: MaterialRow[]
  lang: EditLang
  items: HubItems
  invalid: Invalid
  onChange: (rows: MaterialRow[]) => void
}

export function MaterialsEditor({ rows, lang, items, invalid, onChange }: MaterialsEditorProps) {
  const { t } = useI18n()
  const [picking, setPicking] = useState(false)
  const set = (i: number, patch: Partial<MaterialRow>) => onChange(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)))
  const nameOf = (slug: string) => items.bySlug.get(slug)?.name ?? slug

  return (
    <ListSection
      title={t('admin.section.materials')}
      hint={t('admin.materialsHint')}
      count={rows.length}
      actions={
        picking ? (
          <HubPicker
            items={items}
            added={new Set(rows.map((r) => r.material))}
            onAdd={(slug) => onChange([...rows, { key: rowKey(), material: slug, quantity: '', unit: '', amount: noTexts() }])}
            onClose={() => setPicking(false)}
          />
        ) : (
          <Button className="btn--small" onClick={() => setPicking(true)}>
            <Icon name="plus" size={14} />
            {t('admin.addFromLabShelf')}
          </Button>
        )
      }
    >
      {rows.length === 0 ? (
        <p className="admin-section__empty">{t('admin.noMaterials')}</p>
      ) : (
        <ul className="admin-rows">
          {rows.map((row, i) => {
            const name = nameOf(row.material)
            const at = `materials[${i}]`
            return (
              <li key={row.key} className={`admin-row ${invalid(at) ? 'is-invalid' : ''}`.trim()}>
                <HubThumb slug={row.material} items={items} />
                <div className="admin-row__fields admin-row__fields--amount">
                  <div className={`field admin-field ${invalid(`${at}.quantity`) ? 'is-invalid' : ''}`.trim()}>
                    <label className="field__label" htmlFor={`${row.key}-qty`}>
                      {t('admin.field.quantity')}
                    </label>
                    <div className="field__control">
                      <input
                        id={`${row.key}-qty`}
                        type="text"
                        inputMode="decimal"
                        value={row.quantity}
                        onChange={(e) => set(i, { quantity: e.target.value })}
                      />
                    </div>
                  </div>
                  <div className={`field admin-field ${invalid(`${at}.unit`) ? 'is-invalid' : ''}`.trim()}>
                    <label className="field__label" htmlFor={`${row.key}-unit`}>
                      {t('admin.field.unit')}
                    </label>
                    <div className="field__control">
                      <select
                        id={`${row.key}-unit`}
                        value={row.unit}
                        onChange={(e) => set(i, { unit: e.target.value as MaterialUnit | '' })}
                      >
                        <option value="">{t('admin.unit.none')}</option>
                        {MATERIAL_UNITS.map((u) => (
                          <option key={u} value={u}>
                            {t(`materialUnit.${u}` as MessageKey)}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <TextsField
                    id={`${row.key}-note`}
                    className="admin-row__note"
                    label={t('admin.field.amountNote')}
                    lang={lang}
                    value={row.amount}
                    hint=""
                    invalid={invalid(`${at}.amount`)}
                    onChange={(amount) => set(i, { amount })}
                  />
                </div>
                <RowTools
                  index={i}
                  count={rows.length}
                  label={name}
                  onMove={(to) => onChange(move(rows, i, to))}
                  onRemove={() => onChange(rows.filter((_, n) => n !== i))}
                />
              </li>
            )
          })}
        </ul>
      )}
    </ListSection>
  )
}

type DevicesEditorProps = {
  rows: DeviceRow[]
  lang: EditLang
  items: HubItems
  invalid: Invalid
  onChange: (rows: DeviceRow[]) => void
}

export function DevicesEditor({ rows, lang, items, invalid, onChange }: DevicesEditorProps) {
  const { t } = useI18n()
  const [picking, setPicking] = useState(false)
  const set = (i: number, patch: Partial<DeviceRow>) => onChange(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)))

  return (
    <ListSection
      title={t('admin.section.devices')}
      hint={t('admin.devicesHint')}
      count={rows.length}
      actions={
        picking ? (
          <HubPicker
            items={items}
            added={new Set(rows.map((r) => r.device))}
            onAdd={(slug) => onChange([...rows, { key: rowKey(), device: slug, quantity: '1', purpose: noTexts() }])}
            onClose={() => setPicking(false)}
          />
        ) : (
          <Button className="btn--small" onClick={() => setPicking(true)}>
            <Icon name="plus" size={14} />
            {t('admin.addFromIotShelf')}
          </Button>
        )
      }
    >
      {rows.length === 0 ? (
        <p className="admin-section__empty">{t('admin.noDevices')}</p>
      ) : (
        <ul className="admin-rows">
          {rows.map((row, i) => {
            const at = `devices[${i}]`
            return (
              <li key={row.key} className={`admin-row ${invalid(at) ? 'is-invalid' : ''}`.trim()}>
                <HubThumb slug={row.device} items={items} />
                <div className="admin-row__fields admin-row__fields--device">
                  <div className={`field admin-field ${invalid(`${at}.quantity`) ? 'is-invalid' : ''}`.trim()}>
                    <label className="field__label" htmlFor={`${row.key}-qty`}>
                      {t('admin.field.howMany')}
                    </label>
                    <div className="field__control">
                      <input
                        id={`${row.key}-qty`}
                        type="number"
                        min={1}
                        max={100}
                        value={row.quantity}
                        onChange={(e) => set(i, { quantity: e.target.value })}
                      />
                    </div>
                  </div>
                  <TextsField
                    id={`${row.key}-purpose`}
                    label={t('admin.field.purpose')}
                    lang={lang}
                    value={row.purpose}
                    hint=""
                    invalid={invalid(`${at}.purpose`)}
                    onChange={(purpose) => set(i, { purpose })}
                  />
                </div>
                <RowTools
                  index={i}
                  count={rows.length}
                  label={items.bySlug.get(row.device)?.name ?? row.device}
                  onMove={(to) => onChange(move(rows, i, to))}
                  onRemove={() => onChange(rows.filter((_, n) => n !== i))}
                />
              </li>
            )
          })}
        </ul>
      )}
    </ListSection>
  )
}

type TextListEditorProps = {
  /** `steps` or `safety`: names the fields in errors. */
  name: 'steps' | 'safety'
  rows: TextRow[]
  lang: EditLang
  invalid: Invalid
  onChange: (rows: TextRow[]) => void
}

const TEXT_LISTS = {
  steps: { title: 'admin.section.steps', item: 'admin.stepN', add: 'admin.addStep', empty: 'admin.noSteps', hint: 'admin.stepsHint' },
  safety: { title: 'admin.section.safety', item: 'admin.safetyN', add: 'admin.addSafety', empty: 'admin.noSafety', hint: 'admin.safetyHint' },
} as const satisfies Record<string, Record<string, MessageKey>>

/** Numbered texts: the steps, or the safety rules. */
export function TextListEditor({ name, rows, lang, invalid, onChange }: TextListEditorProps) {
  const { t } = useI18n()
  const keys = TEXT_LISTS[name]
  return (
    <ListSection
      title={t(keys.title)}
      hint={t(keys.hint)}
      count={rows.length}
      actions={
        <Button className="btn--small" onClick={() => onChange([...rows, textRow()])}>
          <Icon name="plus" size={14} />
          {t(keys.add)}
        </Button>
      }
    >
      {rows.length === 0 ? (
        <p className="admin-section__empty">{t(keys.empty)}</p>
      ) : (
        <ol className="admin-rows">
          {rows.map((row, i) => {
            const label = t(keys.item, { n: i + 1 })
            return (
              <li key={row.key} className="admin-row admin-row--text">
                <span className="admin-row__number" aria-hidden="true">
                  {i + 1}
                </span>
                <TextsField
                  id={`${row.key}-text`}
                  className="admin-row__text"
                  label={label}
                  lang={lang}
                  value={row.text}
                  multiline
                  rows={2}
                  invalid={invalid(`${name}[${i}]`)}
                  onChange={(text) => onChange(rows.map((r, n) => (n === i ? { ...r, text } : r)))}
                />
                <RowTools
                  index={i}
                  count={rows.length}
                  label={label}
                  onMove={(to) => onChange(move(rows, i, to))}
                  onRemove={() => onChange(rows.filter((_, n) => n !== i))}
                />
              </li>
            )
          })}
        </ol>
      )}
    </ListSection>
  )
}

type CharactersEditorProps = {
  rows: CharacterRow[]
  lang: EditLang
  invalid: Invalid
  onChange: (rows: CharacterRow[]) => void
}

export function CharactersEditor({ rows, lang, invalid, onChange }: CharactersEditorProps) {
  const { t } = useI18n()
  const set = (i: number, patch: Partial<CharacterRow>) => onChange(rows.map((r, n) => (n === i ? { ...r, ...patch } : r)))
  return (
    <ListSection
      title={t('admin.section.characters')}
      count={rows.length}
      actions={
        <Button
          className="btn--small"
          onClick={() =>
            onChange([...rows, { key: rowKey(), name: noTexts(), role: noTexts(), description: noTexts(), avatarUrl: null }])
          }
        >
          <Icon name="plus" size={14} />
          {t('admin.addCharacter')}
        </Button>
      }
    >
      {rows.length === 0 ? (
        <p className="admin-section__empty">{t('admin.noCharacters')}</p>
      ) : (
        <ul className="admin-rows">
          {rows.map((row, i) => {
            const at = `characters[${i}]`
            const label = row.name.en || t('admin.characterN', { n: i + 1 })
            return (
              <li key={row.key} className="admin-row admin-row--character">
                <div className="admin-row__fields admin-row__fields--character">
                  <TextsField
                    id={`${row.key}-name`}
                    label={t('admin.field.name')}
                    lang={lang}
                    value={row.name}
                    invalid={invalid(`${at}.name`)}
                    onChange={(name) => set(i, { name })}
                  />
                  <TextsField
                    id={`${row.key}-role`}
                    label={t('admin.field.role')}
                    lang={lang}
                    value={row.role}
                    invalid={invalid(`${at}.role`)}
                    onChange={(role) => set(i, { role })}
                  />
                  <TextsField
                    id={`${row.key}-description`}
                    className="admin-row__wide"
                    label={t('admin.field.description')}
                    lang={lang}
                    value={row.description}
                    multiline
                    rows={2}
                    optional
                    invalid={invalid(`${at}.description`)}
                    onChange={(description) => set(i, { description })}
                  />
                </div>
                <RowTools
                  index={i}
                  count={rows.length}
                  label={label}
                  onMove={(to) => onChange(move(rows, i, to))}
                  onRemove={() => onChange(rows.filter((_, n) => n !== i))}
                />
              </li>
            )
          })}
        </ul>
      )}
    </ListSection>
  )
}
