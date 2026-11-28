import { type CaseStudyCharacter } from '../../../api/types'

export function CharacterCard({ character }: { character: CaseStudyCharacter }) {
  return (
    <li className="character">
      {character.avatarUrl ? (
        <img className="character__avatar" src={character.avatarUrl} alt="" />
      ) : (
        <span className="character__avatar character__avatar--initial" aria-hidden="true">
          {character.name.charAt(0)}
        </span>
      )}
      <div>
        <p className="character__name">{character.name}</p>
        <p className="character__role">{character.role}</p>
        {character.description && <p className="character__desc">{character.description}</p>}
      </div>
    </li>
  )
}
