import { type ButtonHTMLAttributes } from 'react'

export type ButtonVariant = 'pop' | 'ghost' | 'tool'

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  /** pop = primary action, ghost = secondary, tool = small toolbar button */
  variant?: ButtonVariant
}

export function Button({ variant = 'ghost', className = '', type = 'button', ...rest }: ButtonProps) {
  return <button type={type} className={`btn btn--${variant} ${className}`.trim()} {...rest} />
}
