import { NavLink } from 'react-router'
import { useI18n } from '../../i18n'
import { EXERCISES_PATH, LIFE_PATH } from './lifeDisplay'

const tabClass = ({ isActive }: { isActive: boolean }) => `hub-tabs__tab${isActive ? ' is-active' : ''}`

/** The two lists of Life Science, each with its own address. */
export function LifeTabs() {
  const { t } = useI18n()
  return (
    <nav className="hub-tabs" aria-label={t('life.sections')}>
      <NavLink to={LIFE_PATH} end className={tabClass}>
        {t('life.tabCourses')}
      </NavLink>
      <NavLink to={EXERCISES_PATH} end className={tabClass}>
        {t('life.tabExercises')}
      </NavLink>
    </nav>
  )
}
