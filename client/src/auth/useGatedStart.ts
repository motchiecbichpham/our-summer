import { useState } from 'react'
import { useNavigate } from 'react-router'
import { useSession } from './useSession'

export function useGatedStart(target: string) {
  const session = useSession()
  const navigate = useNavigate()
  const [gateOpen, setGateOpen] = useState(false)
  const [pending, setPending] = useState(false)

  if (pending && session.status === 'signed-out') {
    setPending(false)
    setGateOpen(true)
  }

  const start = () => {
    if (session.status === 'signed-in') navigate(target)
    else if (session.status === 'signed-out') setGateOpen(true)
    else setPending(true)
  }

  return {
    signedIn: session.status === 'signed-in',
    redirect: pending && session.status === 'signed-in' ? target : null,
    start,
    gateOpen,
    closeGate: () => setGateOpen(false),
  }
}
