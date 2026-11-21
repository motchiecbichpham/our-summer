// Compares fact lists: which facts are errors, and whether the board is done.
// The client has the full rules in client/src/components/simulation/simulation.ts.
import { type Fact, type FactEnd } from '../types/simulation.js'

const endKey = (end: FactEnd | undefined) =>
  end ? `${end.device}#${end.instance}@${end.anchor ?? ''}` : '-'

/** A string that is equal for two facts exactly when they mean the same thing. */
export const factKey = (fact: Fact) => `${fact.action}|${endKey(fact.subject)}|${endKey(fact.target)}`

/** The facts on the board that are neither in the start nor in the goal. */
export function errorFacts(board: Fact[], start: Fact[], goal: Fact[]): Fact[] {
  const allowed = new Set([...start, ...goal].map(factKey))
  return board.filter((fact) => !allowed.has(factKey(fact)))
}

/** Every goal fact is on the board and nothing is an error. An empty goal is never done. */
export function isDone(board: Fact[], start: Fact[], goal: Fact[]): boolean {
  if (goal.length === 0) return false
  const present = new Set(board.map(factKey))
  return goal.every((fact) => present.has(factKey(fact))) && errorFacts(board, start, goal).length === 0
}
