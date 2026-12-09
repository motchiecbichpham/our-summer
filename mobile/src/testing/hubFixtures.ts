// Device Hub objects as GET /api/device-hub returns them (English): names, roles and categories from
// server/db/seeds/012_device-hub.sql; the views are the API's SVG URLs (server/src/hub/render.ts).
import { type HubCategory, type HubDeviceDetail } from '../shared'

const view = (slug: string) => `/api/device-hub/${slug}/images/front-right?v=seed`

export const brainCategory: HubCategory = {
  slug: 'brain',
  name: 'Brain: controllers',
  devices: [
    { slug: 'arduino-uno', name: 'Arduino Uno', role: 'Basic controller, easiest to learn', modelledOn: 'Arduino Uno R3', imageUrl: view('arduino-uno') },
    { slug: 'esp32', name: 'ESP32', role: 'Controller with built-in Wi-Fi and Bluetooth', modelledOn: 'ESP32 DevKit V1, 30 pins', imageUrl: view('esp32') },
  ],
}

export const sensesCategory: HubCategory = {
  slug: 'senses',
  name: 'Senses: sensors',
  devices: [{ slug: 'dht22', name: 'DHT22', role: 'Air temperature and humidity', modelledOn: 'DHT22 / AM2302 in a header socket', imageUrl: view('dht22') }],
}

/** The detail the API returns; `model` (the 3D parts) is not read by the app, so it is left empty. */
export const arduinoDetail = (): HubDeviceDetail => ({
  ...brainCategory.devices[0],
  category: { slug: 'brain', name: brainCategory.name, shelf: 'iot' },
  model: { parts: [] },
})
