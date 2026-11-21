import { type AgeGroup, type CaseDomain, type CaseStudyDevice, type DeviceKind } from '../../api/types'
import { type MessageKey } from '../../i18n'
import { type PillTone } from '../ui'

/** Device slots on a card: two rows of two. With more devices, the last slot becomes "+N more". */
export const MAX_VISIBLE_DEVICES = 4

export const deviceKinds: Record<DeviceKind, { labelKey: MessageKey; tone: PillTone; symbol: string }> = {
  sensor: { labelKey: 'deviceKind.sensor', tone: 'mint', symbol: '●' },
  controller: { labelKey: 'deviceKind.controller', tone: 'violet', symbol: '■' },
  actuator: { labelKey: 'deviceKind.actuator', tone: 'amber', symbol: '▲' },
  connectivity: { labelKey: 'deviceKind.connectivity', tone: 'blue', symbol: '◆' },
}

export const domains: Record<CaseDomain, { labelKey: MessageKey; tone: PillTone }> = {
  smart_home: { labelKey: 'domain.smart_home', tone: 'blue' },
  smart_city: { labelKey: 'domain.smart_city', tone: 'sand' },
  smart_farm: { labelKey: 'domain.smart_farm', tone: 'green' },
  health: { labelKey: 'domain.health', tone: 'red' },
  environment: { labelKey: 'domain.environment', tone: 'mint' },
}

/**
 * Splits devices into the ones shown as pills and the rest, which go into "+N more".
 * Up to `max` devices are all shown; above that, `max - 1` are shown so "+N more" takes the last slot.
 */
export function splitDevices(devices: CaseStudyDevice[], max = MAX_VISIBLE_DEVICES) {
  if (devices.length <= max) return { visible: devices, hidden: [] }
  return { visible: devices.slice(0, max - 1), hidden: devices.slice(max - 1) }
}

/** "Temperature sensor" or "Soil moisture sensor ×2". */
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
