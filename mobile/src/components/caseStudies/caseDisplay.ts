// The tone tables of the case study screens (PillTone differs from the web's); the pure helpers (splitVisible,
// paragraphs) come from `shared`.
import { type CaseDomain, type CaseStudyDevice, type DeviceKind, type MessageKey } from '../../shared'
import { type PillTone } from '../ui'

export const deviceKinds: Record<DeviceKind, { tone: PillTone; symbol: string }> = {
  sensor: { tone: 'green', symbol: '●' },
  controller: { tone: 'violet', symbol: '■' },
  actuator: { tone: 'amber', symbol: '▲' },
  connectivity: { tone: 'neutral', symbol: '◆' },
  component: { tone: 'neutral', symbol: '◇' },
}

export const domains: Record<CaseDomain, { labelKey: MessageKey; tone: PillTone }> = {
  smart_home: { labelKey: 'domain.smart_home', tone: 'neutral' },
  smart_city: { labelKey: 'domain.smart_city', tone: 'neutral' },
  smart_farm: { labelKey: 'domain.smart_farm', tone: 'green' },
  health: { labelKey: 'domain.health', tone: 'red' },
  environment: { labelKey: 'domain.environment', tone: 'green' },
}

/** A device's name, with "×2" after it when the case uses more than one. */
export const deviceLabel = (device: Pick<CaseStudyDevice, 'name' | 'quantity'>) =>
  device.quantity > 1 ? `${device.name} ×${device.quantity}` : device.name
