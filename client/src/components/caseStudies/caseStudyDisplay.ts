import { type AgeGroup, type CaseDomain, type CaseStudyDevice, type DeviceKind } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { type PillTone } from '../ui'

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

export { splitVisible as splitDevices } from '../../lib/labText'

export function deviceLabel(device: CaseStudyDevice) {
  return device.quantity > 1 ? `${device.name} ×${device.quantity}` : device.name
}

export const ageGroupLabelKeys: Record<AgeGroup, MessageKey> = {
  primary: 'ageGroup.primary',
  secondary: 'ageGroup.secondary',
  high_school: 'ageGroup.high_school',
}

/** Easy to hard: green, yellow, coral. */
export const difficultyTones: Record<number, PillTone> = { 1: 'green', 2: 'amber', 3: 'red' }

export const difficultyLabelKeys: Record<number, MessageKey> = {
  1: 'difficulty.1',
  2: 'difficulty.2',
  3: 'difficulty.3',
}
