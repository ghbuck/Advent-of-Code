import { getInput } from '#utils/files/index.ts'
import { Grid } from '#utils/models/Grid.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

type Trace = '|' | '-' | 'F' | '7' | 'L' | 'J'

const TRACES: Trace[] = ['|', '-', 'F', '7', 'L', 'J'] as const
const DAMAGED = '.' as const
const OBSTRUCTION = '#' as const

type MainboardItem = Trace | typeof OBSTRUCTION | typeof DAMAGED

type Direction = 'above' | 'below' | 'left' | 'right'

const OPPOSITE: Record<Direction, Direction> = {
  above: 'below',
  below: 'above',
  left: 'right',
  right: 'left',
}
const DIRECTIONS = Object.keys(OPPOSITE) as Direction[]

const CONNECTIONS: Record<Trace, Direction[]> = {
  '|': ['above', 'below'],
  '-': ['left', 'right'],
  F: ['below', 'right'],
  '7': ['below', 'left'],
  L: ['above', 'right'],
  J: ['above', 'left'],
}

interface RepairResult {
  filled: number[]
  solvable: boolean
}

interface Guess {
  key: number
  candidates: Trace[]
}

type TimeMap = Record<Trace, number>
const TIME_MAP: TimeMap = {
  '|': 2,
  '-': 3,
  F: 5,
  '7': 7,
  L: 11,
  J: 13,
}

const isObstruction = (cell: unknown): cell is typeof OBSTRUCTION => cell === OBSTRUCTION
const isDamaged = (cell: unknown): cell is typeof DAMAGED => cell === DAMAGED
const isTrace = (cell: unknown): cell is Trace => TRACES.includes(cell as Trace)

const parseInput = (input: string): Grid<MainboardItem> => {
  return new Grid<MainboardItem>({
    input,
    splitter1: '\n',
    splitter2: '',
    typeConstructor: (value: unknown): MainboardItem => {
      if (!isTrace(value) && !isObstruction(value) && !isDamaged(value)) {
        throw new Error(`Unknown mainboard item: ${JSON.stringify(value)}`)
      }
      return value
    },
  })
}

const getCandidates = (grid: Grid<MainboardItem>, key: number): Trace[] => {
  // Get the neighborhood of the cell with the given key
  const neighborhood = grid.mapTheNeighborhood(key)

  // Filter traces that are compatible with the neighborhood connections
  return TRACES.filter((trace) =>
    DIRECTIONS.every((direction) => {
      // Check if the trace connects in this direction and if the neighbor is compatible
      const connects = CONNECTIONS[trace].includes(direction)
      const neighborKey = neighborhood.get(direction)
      if (neighborKey === undefined) {
        return !connects
      }

      const neighbor = grid.getCellItemsByKey(neighborKey)[0]
      // If the neighbor is damaged, we assume it can connect in any direction
      if (isDamaged(neighbor)) {
        return true
      }

      // Otherwise, the trace is compatible if it connects in this direction and
      // the neighbor connects back
      return connects === (isTrace(neighbor) && CONNECTIONS[neighbor].includes(OPPOSITE[direction]))
    }),
  )
}

const getKeys = (grid: Grid<MainboardItem>, matches: (cell: unknown) => boolean): number[] => {
  const keys: number[] = []

  for (const { key, items } of grid.cells()) {
    if (matches(items[0])) {
      keys.push(key)
    }
  }

  return keys
}

const getNeighborKeys = (grid: Grid<MainboardItem>, key: number): number[] => {
  const neighborKeys: number[] = []

  for (const neighborKey of grid.mapTheNeighborhood(key).values()) {
    if (neighborKey !== undefined) {
      neighborKeys.push(neighborKey)
    }
  }

  return neighborKeys
}

const repairTraces = (
  grid: Grid<MainboardItem>,
  damaged = new Set(getKeys(grid, isDamaged)),
  // the damaged cells whose neighborhood has changed since they were last checked
  worklist = [...damaged],
): RepairResult => {
  const filled: number[] = []

  // Keep placing cells until there is nothing left to check
  while (worklist.length) {
    const key = worklist.pop()

    // Skip cells that are not damaged, as we only want to repair damaged cells
    if (key === undefined || !damaged.has(key)) {
      continue
    }

    // Get the possible trace candidates for this damaged cell
    const candidates = getCandidates(grid, key)

    // No candidates means that an earlier guess was wrong
    if (candidates.length === 0) {
      return { filled, solvable: false }
    }

    // If there is exactly one candidate, it is the right one and should be placed
    if (candidates.length === 1) {
      grid.replaceItems(candidates[0], key)
      damaged.delete(key)
      filled.push(key)

      // the neighbors of this cell may now be forced
      worklist.push(...getNeighborKeys(grid, key))
    }
  }

  return { filled, solvable: true }
}

// looks for a closed loop that passes through one of the starting cells but leaves other cells out
const hasShortLoop = (grid: Grid<MainboardItem>, starts: number[], loopSize: number): boolean => {
  const visited = new Set<number>()

  for (const start of starts) {
    if (visited.has(start)) {
      continue
    }

    // a Set iterator also visits members added during iteration
    const path = new Set([start])
    let isClosed = true

    for (const key of path) {
      visited.add(key)
      const item = grid.getCellItemsByKey(key)[0]

      // reaching a damaged cell means the path is still open
      if (!isTrace(item)) {
        isClosed = false
        break
      }

      const neighborhood = grid.mapTheNeighborhood(key)
      for (const direction of CONNECTIONS[item]) {
        const neighborKey = neighborhood.get(direction)
        if (neighborKey !== undefined) {
          path.add(neighborKey)
        }
      }
    }

    if (isClosed && path.size < loopSize) {
      return true
    }
  }

  return false
}

const findMostConstrainedCell = (
  grid: Grid<MainboardItem>,
  damaged: Set<number>,
): Guess | undefined => {
  let best: Guess | undefined

  for (const key of damaged) {
    const candidates = getCandidates(grid, key)

    // ties go to the lowest key because the set order shifts
    // on undo, and the search time is very sensitive to it
    const isFewer = !best || candidates.length < best.candidates.length
    const isEarlierTie = best && candidates.length === best.candidates.length && key < best.key

    if (isFewer || isEarlierTie) {
      best = { key, candidates }
    }
  }

  return best
}

// backtracking search that leaves the grid repaired on success and untouched on failure
const repairSingleLoop = (
  grid: Grid<MainboardItem>,
  damaged = new Set(getKeys(grid, isDamaged)),
  loopSize = getKeys(grid, (cell) => !isObstruction(cell)).length,
  // omitted on the first call so that every cell gets checked
  guessKey?: number,
): boolean => {
  const isFirstCall = guessKey === undefined
  const worklist = isFirstCall ? undefined : getNeighborKeys(grid, guessKey)
  const { filled, solvable } = repairTraces(grid, damaged, worklist)

  // a new loop has to pass through a newly placed cell
  const placed = isFirstCall ? getKeys(grid, (cell) => !isObstruction(cell)) : [guessKey, ...filled]

  if (solvable && !hasShortLoop(grid, placed, loopSize)) {
    const guess = findMostConstrainedCell(grid, damaged)

    // nothing left to guess, so the board is repaired
    if (!guess) {
      return true
    }

    for (const candidate of guess.candidates) {
      grid.replaceItems(candidate, guess.key)
      damaged.delete(guess.key)

      if (repairSingleLoop(grid, damaged, loopSize, guess.key)) {
        return true
      }

      grid.replaceItems(DAMAGED, guess.key)
      damaged.add(guess.key)
    }
  }

  // undo the forced cells before backing up
  for (const key of filled) {
    grid.replaceItems(DAMAGED, key)
    damaged.add(key)
  }

  return false
}

const getTimeValue = (grid: Grid<MainboardItem>): number => {
  let totalTime = 0

  for (const { point, items } of grid.cells()) {
    // We only consider the top item in each cell
    const cell = items[0]

    if (isTrace(cell)) {
      // Multiply the time value by the position-based factor
      totalTime += (TIME_MAP[cell] ?? 0) * (1 + point.y + 1000 * point.x)
    }
  }

  return totalTime
}

const part1 = (grid: Grid<MainboardItem>): number => {
  repairTraces(grid)
  return getTimeValue(grid)
}

const part2 = (grid: Grid<MainboardItem>): number => {
  if (!repairSingleLoop(grid)) {
    throw new Error('No single loop repairs this mainboard')
  }
  return getTimeValue(grid)
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 1853455 : 7949369805,
    part2: params.isTest ? 2663193 : 8699156735,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? part1(input) : undefined,
    answer2: params.part === 'all' || params.part === 2 ? part2(input) : undefined,
    solution,
  })
}
