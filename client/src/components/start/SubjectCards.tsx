import { Link } from 'react-router'
import aiCover from '../../assets/art/cover-ai-basics.svg'
import labCover from '../../assets/art/cover-chemistry-lab.svg'
import lifeCover from '../../assets/art/cover-life-science.svg'
import { useI18n, type MessageKey } from '../../i18n'
import { Icon, type FactTone } from '../ui'

type Subject = { to: string; title: MessageKey; sub: MessageKey; cover: string; tone: FactTone }

const SUBJECTS: readonly Subject[] = [
  { to: '/life-science', title: 'nav.life', sub: 'mobile.home.lifeSub', cover: lifeCover, tone: 'green' },
  { to: '/chemistry-lab', title: 'nav.lab', sub: 'mobile.home.labSub', cover: labCover, tone: 'purple' },
  { to: '/ai-basics', title: 'nav.ai', sub: 'mobile.home.aiSub', cover: aiCover, tone: 'sky' },
]

/** The three subjects: tall cards on Home, short rows over the Welcome scene. */
export function SubjectCards({ variant }: { variant: 'tall' | 'row' }) {
  const { t } = useI18n()
  return (
    <ul className={`subjects subjects--${variant}`}>
      {SUBJECTS.map((subject) => (
        <li key={subject.to}>
          <Link className="subject-card" to={subject.to}>
            <span className={`subject-card__cover tone--${subject.tone}`}>
              <img src={subject.cover} alt="" />
            </span>
            <span className="subject-card__text">
              <span className="subject-card__title">{t(subject.title)}</span>
              <span className="subject-card__sub">{t(subject.sub)}</span>
            </span>
            {variant === 'tall' && <Icon name="chevronRight" size={26} stroke={2.5} />}
          </Link>
        </li>
      ))}
    </ul>
  )
}
