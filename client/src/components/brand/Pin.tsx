import { type ReactNode } from 'react'
import pin from '../../assets/art/pin.svg'
import pinHead from '../../assets/art/pin-head.svg'

/** Pin, the robot, as a picture. Decorative: what Pin says is text next to it. */
export function Pin({ className = '' }: { className?: string }) {
  return <img className={`pin ${className}`.trim()} src={pin} alt="" />
}

export function PinHead({ className = '' }: { className?: string }) {
  return <img className={`pin-head ${className}`.trim()} src={pinHead} alt="" />
}

/** A strip with Pin's head, a line and an optional action. */
export function PinSays({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="pin-says">
      <PinHead />
      <div className="pin-says__text">{children}</div>
      {action}
    </div>
  )
}
