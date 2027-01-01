import { Icon, type IconName } from './Icon'

export type FactTone = 'sky' | 'purple' | 'green' | 'sun' | 'coral'
export type Fact = { icon: IconName; text: string; tone: FactTone }

/** Short facts side by side, each an icon on its own tint. */
export function FactTiles({ facts }: { facts: Fact[] }) {
  return (
    <ul className="fact-tiles">
      {facts.map((fact) => (
        <li key={fact.text} className={`fact-tile tone--${fact.tone}`}>
          <Icon name={fact.icon} size={24} stroke={2.5} />
          <span>{fact.text}</span>
        </li>
      ))}
    </ul>
  )
}
