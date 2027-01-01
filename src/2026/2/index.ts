import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

// pass `-o [number] on test run to select a specific test program
const testAnswers: Record<string, number> = {
  // part 1
  obbvb: 16,
  roygbv: 11,
  vbgyor: 30,
  vvvvvv: 35,
  // part 2
  rybryb: 32,
  vrvbvg: 33,
  groovyyoyo: 55,
  roygbvroygbvroygbv: 103,
}

type WaypointStop = 'r' | 'o' | 'y' | 'g' | 'b' | 'v'
const waypointMap: Record<WaypointStop, number> = {
  r: 0,
  o: 1,
  y: 2,
  g: 3,
  b: 4,
  v: 5,
}
const numWaypointStops = Object.keys(waypointMap).length

const testPrograms = Object.keys(testAnswers)

const parseInput = (input: string): WaypointStop[] => {
  const baseArray = input.split('\n').map((line: string) => line.split(''))
  return baseArray[0] as WaypointStop[]
}

const getDistance = (fromIndex: number, toIndex: number): number => {
  if (toIndex > fromIndex) {
    return toIndex - fromIndex
  } else {
    return numWaypointStops - fromIndex + toIndex
  }
}

const part1 = (program: WaypointStop[]): number => {
  let dist = 0
  let lastCharIndex = 0

  for (const char of program) {
    const charIndex = waypointMap[char]
    dist += getDistance(lastCharIndex, charIndex)

    lastCharIndex = charIndex
  }

  return dist
}

const part2 = (program: WaypointStop[]): number => {
  // get unique points in roygbv order, since this is the natural circular order of the waypoints
  const uniquePoints = new Set<WaypointStop>(program)
    .values()
    .toArray()
    .toSorted((a, b) => waypointMap[a] - waypointMap[b])

  // start with the first unique point as the initial sorted point
  const sortedUniquePoints: WaypointStop[] = uniquePoints.splice(0, 1)

  // while there are still unique points to place, find the furthest one from the last placed point
  while (uniquePoints.length > 0) {
    const thisPoint = sortedUniquePoints[sortedUniquePoints.length - 1]
    const thisMapIndex = waypointMap[thisPoint]

    // find the point in uniquePoints that is furthest from thisPoint in the circular order
    const [, furthestIndex] = uniquePoints.reduce(
      (furthest: [number, number], point, index) => {
        const [furthestDist] = furthest
        const mapIndex = waypointMap[point]

        const dist = getDistance(thisMapIndex, mapIndex)

        if (dist > furthestDist) {
          return [dist, index]
        }

        return furthest
      },
      [-1, -1],
    )

    // remove the furthest point from uniquePoints and add it to the sorted list
    sortedUniquePoints.push(...uniquePoints.splice(furthestIndex, 1))
  }

  // at this point, sortedUniquePoints contains the unique points
  // in the order that maximizes the distance between consecutive points
  const counts = Object.fromEntries(sortedUniquePoints.map((point) => [point, 0])) as Record<
    WaypointStop,
    number
  >
  for (const point of program) {
    counts[point]++
  }

  // reconstruct the program by repeating each unique point according to its original count
  const newProgram = Object.entries(counts).flatMap(([point, count]) =>
    Array<WaypointStop>(count).fill(point as WaypointStop),
  )

  // now we have a new program that can use part 1's logic to calculate the total distance
  return part1(newProgram)
}

export const run = async (params: RunParams) => {
  const testIndex = Number(Object.keys(params.other ?? {})[0]) || 0
  const testProgram = testPrograms[testIndex]

  const solution: Solution = {
    part1: params.isTest ? testAnswers[testProgram] : 3790,
    part2: params.isTest ? testAnswers[testProgram] : 6409,
  }

  const input = params.isTest ? parseInput(testProgram) : parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? part1(input) : undefined,
    answer2: params.part === 'all' || params.part === 2 ? part2(input) : undefined,
    solution,
  })
}
