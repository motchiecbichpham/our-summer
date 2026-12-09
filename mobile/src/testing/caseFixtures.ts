// The Hanoi study room case, from docs/cases/001-hanoi-study-room.md, as GET /api/case-studies returns it (English).
// The text is the doc's, in full and unchanged. Mapping, by doc section:
//   "The case" table: slug, name, short_description, mission, location_name, country_code, domain, age_group,
//     difficulty, estimated_minutes, cover_image_alt (coverImage.alt)
//   story_setting, story_problem, story_stakes, real_world_note: story.setting, .problem, .stakes, .realWorldNote
//   Characters table: characters (name, role, description)
//   Devices table (name, kind, quantity, purpose) and "Catalogue descriptions" (shortDescription): the 7 devices,
//     in the summary and the detail alike
//   Kit line: kit (CircuitMess Butter Bot, with the URL the doc gives)
// Fields with no counterpart in the doc, left empty or neutral: id (1), learnerCount (0), myStatus (null), the
// character avatarUrl (null) and the cover URL's version (`?v=doc`).
// No case is seeded while the IoT lab is rebuilt (CLAUDE.md), so this is the only real case content there is; when
// the seeds bring cases back, take these values from them. The device slugs are the doc's own, not Device Hub slugs.
import { type CaseStudyDetail, type CaseStudySummary, type Paginated } from '../shared'

const kit = { slug: 'butter-bot', name: 'Butter Bot', maker: 'CircuitMess', url: 'https://circuitmess.com/fr-en/bundles/butter-bot' }

export const hanoiStudyRoom: CaseStudySummary = {
  id: 1,
  slug: 'hanoi-study-room',
  name: 'Fresh air for exam summer',
  shortDescription:
    'Minh studies for the grade 10 exam in a small, closed bedroom in Hanoi. By evening he is sleepy and has a headache. Build a desk robot that keeps an eye on the air for him.',
  coverImage: {
    url: '/api/case-studies/hanoi-study-room/images/cover?v=doc',
    alt: "Front view of Bơ, Minh's desk robot, built from the Butter Bot kit",
  },
  locationName: 'Hanoi, Vietnam',
  countryCode: 'VN',
  domain: 'smart_home',
  ageGroup: 'secondary',
  difficulty: 1,
  estimatedMinutes: 45,
  devices: [
    { slug: 'gas-sensor', name: 'Gas sensor', kind: 'sensor', quantity: 1 },
    { slug: 'temp-humidity-sensor', name: 'Temperature & humidity sensor', kind: 'sensor', quantity: 1 },
    { slug: 'motion-sensor', name: 'Motion sensor', kind: 'sensor', quantity: 1 },
    { slug: 'robot-controller', name: 'Robot controller', kind: 'controller', quantity: 1 },
    { slug: 'led-module', name: 'LED module', kind: 'actuator', quantity: 1 },
    { slug: 'speaker', name: 'Speaker', kind: 'actuator', quantity: 1 },
    { slug: 'ir-module', name: 'Infrared transmitter', kind: 'actuator', quantity: 1 },
  ],
  kit,
}

export const caseList = (items: CaseStudySummary[], page = 1, totalPages = 1, total = items.length): Paginated<CaseStudySummary> => ({
  items,
  page,
  pageSize: 12,
  total,
  totalPages,
})

const DEVICE_TEXT: Record<string, { shortDescription: string; purpose: string }> = {
  'gas-sensor': { shortDescription: 'Measures gases in the air to tell how fresh or stale it is.', purpose: 'Tells Bơ how stale the air in the room is getting.' },
  'temp-humidity-sensor': { shortDescription: 'Measures how hot the air is and how much water it holds.', purpose: 'Shows whether the room is too hot or too damp to study well.' },
  'motion-sensor': { shortDescription: 'Notices when something warm, like a person, moves nearby.', purpose: 'Notices when Minh is at his desk and when he has left.' },
  'robot-controller': { shortDescription: "The robot's small computer: it reads the sensors and decides what to do.", purpose: "Bơ's brain: reads the sensors and decides what to do." },
  'led-module': { shortDescription: 'Small lights that can glow in different colours.', purpose: 'Glows green, orange or red so Minh can see the air quality at a glance.' },
  speaker: { shortDescription: 'Plays sounds and lets the robot talk.', purpose: 'Bơ says out loud when it\'s time to open the window.' },
  'ir-module': { shortDescription: 'Sends invisible light signals, like a TV remote.', purpose: 'Copies the air conditioner remote, so Bơ can switch it off.' },
}

export const hanoiDetail = (changes: Partial<CaseStudyDetail> = {}): CaseStudyDetail => ({
  ...hanoiStudyRoom,
  story: {
    setting:
      "It is June in Hanoi. Outside, the air is hot and wet, often above 35°C, and the streets are loud with motorbikes until late at night.\n\nMinh is 14. In a few weeks he takes the grade 10 entrance exam, and every place at the good public high schools is fought for. So every evening after dinner he shuts himself in his small bedroom, closes the window against the heat and the noise, turns on the air conditioner, and studies until eleven.\n\nOn his desk sits Bơ, the little robot he built from a kit last month. So far Bơ only tells jokes.",
    problem:
      'Every evening goes the same way. At seven Minh feels sharp. By nine he is yawning, his head aches, and the same exercise takes three tries.\n\nHis mother thinks he is just tired. But the room is small, the window and door are shut for hours, and every breath Minh lets out adds carbon dioxide to the air. Nobody notices, because stale air has no colour and almost no smell.\n\nAnd when Minh finally goes to bed, or leaves for a snack and forgets, the air conditioner keeps running in an empty room all night.',
    stakes:
      "If nothing changes, Minh spends his most important study weeks half asleep, and his mother pays for cooling an empty room every night. Hanoi summers are also when the city's power grid is under the most strain, so wasted electricity matters for everyone.",
    realWorldNote:
      'Outdoor air has about 420 parts per million (ppm) of carbon dioxide. In a closed bedroom with one person, it can climb past 1,000 ppm within a few hours. Many building guidelines aim to stay below about 1,000 ppm, and studies have linked higher levels with sleepiness and weaker concentration.',
  },
  mission:
    'Make the robot glow and speak when the air gets stale, and turn the air conditioner off by infrared when nobody has been at the desk for 10 minutes.',
  characters: [
    { name: 'Minh', role: 'Student, 14, preparing for the grade 10 exam', description: 'Hard-working, but by nine o\'clock his eyes close over his maths book.', avatarUrl: null },
    { name: 'Mrs. Lan', role: "Minh's mother", description: 'Works long days. She worries about Minh\'s health and about the electricity bill.', avatarUrl: null },
    { name: 'Bơ', role: "Minh's desk robot", description: 'Built from a kit. It can talk, glow and send remote-control signals, but nobody has taught it anything useful yet.', avatarUrl: null },
  ],
  devices: hanoiStudyRoom.devices.map((d) => ({ ...d, ...DEVICE_TEXT[d.slug] })),
  learnerCount: 0,
  myStatus: null,
  ...changes,
})

/** The devices the filter offers (docs/cases/001: the case's catalogue entries). */
export const deviceOptions = [
  { slug: 'gas-sensor', name: 'Gas sensor', kind: 'sensor' as const },
  { slug: 'led-module', name: 'LED module', kind: 'actuator' as const },
]
