import { type Fact, type FactEnd } from '../types/simulation.js'

const endKey = (end: FactEnd | undefined) =>
  end ? `${end.device}#${end.instance}@${end.anchor ?? ''}` : '-'

export const factKey = (fact: Fact) => `${fact.action}|${endKey(fact.subject)}|${endKey(fact.target)}`

export function errorFacts(board: Fact[], start: Fact[], goal: Fact[]): Fact[] {
  const allowed = new Set([...start, ...goal].map(factKey))
  return board.filter((fact) => !allowed.has(factKey(fact)))
}

export function isDone(board: Fact[], start: Fact[], goal: Fact[]): boolean {
  if (goal.length === 0) return false
  const present = new Set(board.map(factKey))
  return goal.every((fact) => present.has(factKey(fact))) && errorFacts(board, start, goal).length === 0
}
