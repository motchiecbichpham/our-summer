import { type CaseDomain, type CaseStudyDevice, type DeviceKind } from '../../api/types'
import { type PillTone } from '../ui'

export const MAX_VISIBLE_DEVICES = 4

export const deviceKinds: Record<DeviceKind, { label: string; tone: PillTone; symbol: string }> = {
  sensor: { label: 'Sensor', tone: 'mint', symbol: '●' },
  controller: { label: 'Controller', tone: 'violet', symbol: '■' },
  actuator: { label: 'Actuator', tone: 'amber', symbol: '▲' },
  connectivity: { label: 'Connectivity', tone: 'blue', symbol: '◆' },
}

export const domains: Record<CaseDomain, { label: string; tone: PillTone }> = {
  smart_home: { label: 'Smart home', tone: 'blue' },
  smart_city: { label: 'Smart city', tone: 'sand' },
  smart_farm: { label: 'Smart farm', tone: 'green' },
  health: { label: 'Health', tone: 'red' },
  environment: { label: 'Environment', tone: 'mint' },
}

/** Splits devices into the ones shown as pills and the rest, which go into "+N more". */
export function splitDevices(devices: CaseStudyDevice[], max = MAX_VISIBLE_DEVICES) {
  if (devices.length <= max) return { visible: devices, hidden: [] }
  return { visible: devices.slice(0, max), hidden: devices.slice(max) }
}

/** "Temperature sensor" or "Soil moisture sensor ×2". */
export function deviceLabel(device: CaseStudyDevice) {
  return device.quantity > 1 ? `${device.name} ×${device.quantity}` : device.name
}
