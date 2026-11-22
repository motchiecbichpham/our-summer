export type ChecklistItem = {
  id: string
  label: string
  done: boolean
}

type ChecklistProps = {
  items: ChecklistItem[]
}

export function Checklist({ items }: ChecklistProps) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id} className={`checklist__item ${item.done ? 'is-done' : ''}`.trim()}>
          <span className="checklist__box" aria-hidden="true">
            {item.done ? '✓' : ''}
          </span>
          <span>
            {item.label}
            <span className="visually-hidden">{item.done ? ' (done)' : ''}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}
