import { type ExperimentStep } from '../../../api/types'

export function StepList({ steps }: { steps: ExperimentStep[] }) {
  return (
    <ol className="experiment__steps">
      {steps.map((step, i) => (
        <li key={step.position} className="experiment__step">
          <span className="experiment__step-number" aria-hidden="true">
            {i + 1}
          </span>
          <p className="experiment__step-text">{step.text}</p>
        </li>
      ))}
    </ol>
  )
}
