/**
 * Where can I be after exactly `steps` moves? E.g. N button presses, N steps on a grid.
 * States dedupe by `===`, so use primitives.
 *
 * @param start The initial state.
 * @param getNeighbors A function that returns the neighboring states of a given state.
 * @param steps The exact number of moves to make from the start state.
 * @returns The distinct states at exactly `steps` moves; earlier states are dropped unless revisited.
 */
export const statesAfter = <T>(
  start: T,
  getNeighbors: (state: T) => Iterable<T>,
  steps: number,
): Set<T> => {
  let seen = new Set<T>([start])

  for (let step = 0; step < steps; step++) {
    seen = new Set([...seen].flatMap((state) => [...getNeighbors(state)]))
  }

  return seen
}

/**
 * Where can I ever get to? E.g. flood fill, connected region, values under a limit.
 * States dedupe by `===`, so use primitives.
 * Never terminates if the allowed states are unbounded.
 *
 * @param start The initial state, included even if `isAllowed` rejects it.
 * @param getNeighbors A function that returns the neighboring states of a given state.
 * @param isAllowed A function that determines if a neighbor may be visited.
 * @returns The start state and every state reachable from it through allowed states.
 */
export const reachable = <T>(
  start: T,
  getNeighbors: (state: T) => Iterable<T>,
  isAllowed: (state: T) => boolean,
): Set<T> => {
  const seen = new Set<T>([start])

  // Set iteration also visits entries added during the loop
  for (const state of seen) {
    for (const neighbor of getNeighbors(state)) {
      if (isAllowed(neighbor)) seen.add(neighbor)
    }
  }

  return seen
}
