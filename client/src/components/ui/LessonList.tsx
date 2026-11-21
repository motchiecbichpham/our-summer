export type Lesson = {
  id: string
  title: string
  done: boolean
}

export type LessonGroup = {
  id: string
  title: string
  lessons: Lesson[]
}

type LessonListProps = {
  groups: LessonGroup[]
  activeId: string
  onSelect: (id: string) => void
}

/** Sidebar course tree: chapters with their lessons. */
export function LessonList({ groups, activeId, onSelect }: LessonListProps) {
  return (
    <nav aria-label="Lessons">
      {groups.map((group) => (
        <div key={group.id} className="lesson-list__group">
          <h2 className="eyebrow lesson-list__heading">{group.title}</h2>
          <ul>
            {group.lessons.map((lesson) => {
              const active = lesson.id === activeId
              const classes = ['lesson', active && 'is-active', lesson.done && 'is-done']
                .filter(Boolean)
                .join(' ')
              return (
                <li key={lesson.id} className={classes}>
                  <button
                    type="button"
                    className="lesson__link"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => onSelect(lesson.id)}
                  >
                    <span className="lesson__mark" aria-hidden="true">
                      {lesson.done ? '✓' : '○'}
                    </span>
                    <span className="lesson__title">{lesson.title}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </nav>
  )
}
