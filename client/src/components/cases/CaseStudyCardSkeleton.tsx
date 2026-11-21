/** Grey placeholder shaped like a card, shown while loading. */
export function CaseStudyCardSkeleton() {
  return (
    <div className="case-card case-card--skeleton" aria-hidden="true">
      <div className="case-card__cover skeleton" />
      <div className="case-card__body">
        <span className="skeleton skeleton--line" style={{ width: '45%' }} />
        <span className="skeleton skeleton--title" style={{ width: '80%' }} />
        <span className="skeleton skeleton--line" />
        <span className="skeleton skeleton--line" style={{ width: '70%' }} />
        <div className="case-card__devices">
          <span className="skeleton skeleton--pill" />
          <span className="skeleton skeleton--pill" />
        </div>
      </div>
    </div>
  )
}
