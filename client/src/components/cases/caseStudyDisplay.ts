import { type AgeGroup, type CaseDomain, type CaseStudyDevice, type DeviceKind } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { type PillTone } from '../ui'

export const MAX_VISIBLE_DEVICES = 4

export const deviceKinds: Record<DeviceKind, { labelKey: MessageKey; tone: PillTone; symbol: string }> = {
  sensor: { labelKey: 'deviceKind.sensor', tone: 'mint', symbol: '●' },
  controller: { labelKey: 'deviceKind.controller', tone: 'violet', symbol: '■' },
  actuator: { labelKey: 'deviceKind.actuator', tone: 'amber', symbol: '▲' },
  connectivity: { labelKey: 'deviceKind.connectivity', tone: 'blue', symbol: '◆' },
  component: { labelKey: 'deviceKind.component', tone: 'sand', symbol: '◇' },
}

export const domains: Record<CaseDomain, { labelKey: MessageKey; tone: PillTone }> = {
  smart_home: { labelKey: 'domain.smart_home', tone: 'blue' },
  smart_city: { labelKey: 'domain.smart_city', tone: 'sand' },
  smart_farm: { labelKey: 'domain.smart_farm', tone: 'green' },
  health: { labelKey: 'domain.health', tone: 'red' },
  environment: { labelKey: 'domain.environment', tone: 'mint' },
}

export function splitDevices<T>(devices: T[], max = MAX_VISIBLE_DEVICES): { visible: T[]; hidden: T[] } {
  if (devices.length <= max) return { visible: devices, hidden: [] }
  return { visible: devices.slice(0, max - 1), hidden: devices.slice(max - 1) }
}

export function deviceLabel(device: CaseStudyDevice) {
  return device.quantity > 1 ? `${device.name} ×${device.quantity}` : device.name
}

export const ageGroupLabelKeys: Record<AgeGroup, MessageKey> = {
  primary: 'ageGroup.primary',
  secondary: 'ageGroup.secondary',
  high_school: 'ageGroup.high_school',
}

export const difficultyLabelKeys: Record<number, MessageKey> = {
  1: 'difficulty.1',
  2: 'difficulty.2',
  3: 'difficulty.3',
}
