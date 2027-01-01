export interface BFSParams<T> {
  start: T
  getNeighbors: (state: T) => Iterable<T>
  isGoal: (state: T) => boolean
  /** Required for object states, which are otherwise deduplicated by reference. */
  getKey?: (state: T) => unknown
}

/**
 * @returns the fewest steps from start to a goal state, or -1 if no goal is reachable.
 */
export const bfs = <T>({
  start,
  getNeighbors,
  isGoal,
  getKey = (state) => state,
}: BFSParams<T>): number => {
  if (isGoal(start)) return 0

  const seen = new Set<unknown>([getKey(start)])
  let frontier: T[] = [start]

  for (let steps = 1; frontier.length > 0; steps++) {
    const nextFrontier: T[] = []

    for (const state of frontier) {
      for (const neighbor of getNeighbors(state)) {
        if (isGoal(neighbor)) return steps

        const key = getKey(neighbor)
        if (!seen.has(key)) {
          seen.add(key)
          nextFrontier.push(neighbor)
        }
      }
    }

    frontier = nextFrontier
  }

  return -1
}
