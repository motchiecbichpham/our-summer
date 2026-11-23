import { type Fact, type FactEnd } from '../types/simulation.js'

const endKey = (end: FactEnd | undefined) =>
  end ? `${end.device}#${end.instance}@${end.anchor ?? ''}` : '-'

/** A fact's identity. A wire or cable is the same whichever end it was started from (as on the client). */
export const factKey = (fact: Fact) => {
  const ends = [endKey(fact.subject), endKey(fact.target)]
  if (fact.action === 'connect_wire' || fact.action === 'connect_cable') ends.sort()
  return `${fact.action}|${ends[0]}|${ends[1]}`
}

export function errorFacts(board: Fact[], start: Fact[], goal: Fact[]): Fact[] {
  const allowed = new Set([...start, ...goal].map(factKey))
  return board.filter((fact) => !allowed.has(factKey(fact)))
}

export function isDone(board: Fact[], start: Fact[], goal: Fact[]): boolean {
  if (goal.length === 0) return false
  const present = new Set(board.map(factKey))
  return goal.every((fact) => present.has(factKey(fact))) && errorFacts(board, start, goal).length === 0
}
