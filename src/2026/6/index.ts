import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

// type Edge = [number, number]
type Coordinate = [number, number]
type AdjacencyMap = Map<number, number[]>

const anchorVertices = [1, 2, 3]

// define the possible rotations for the coordinates
const rotations: ((coord: Coordinate) => Coordinate)[] = [
  ([x, y]: Coordinate) => [x, y],
  ([x, y]: Coordinate) => [-y, x],
  ([x, y]: Coordinate) => [-x, -y],
  ([x, y]: Coordinate) => [y, -x],
]

// we need to also account for mirrored versions of the rotations
const transforms: ((coord: Coordinate) => Coordinate)[] = [
  ...rotations,
  ...rotations.map((rotate) => (coord: Coordinate) => rotate([coord[0], -coord[1]])),
]

const getWithCertainty = (map: AdjacencyMap, key: number): number[] => {
  const neighbors = map.get(key)
  if (!neighbors) {
    throw new Error(`No neighbors found for key ${key}`)
  }
  return neighbors
}

const findWithCertainty = (neighbors: number[], comparator: (n: number) => boolean): number => {
  const found = neighbors.find(comparator)
  if (found === undefined) {
    throw new Error(`No neighbor found matching the comparator`)
  }
  return found
}

const getActualCoordinates = (isTest: boolean): Coordinate[] => {
  if (isTest)
    return [
      [11, 20],
      [10, 22],
      [12, 20],
    ]
  return [
    [47, 30],
    [29, 59],
    [56, 35],
  ]
}

const getTargetVertex = (isTest: boolean): number => {
  return isTest ? 7 : 2026
}

const getCornersAndEdges = (map: AdjacencyMap, vertices: number[]): [Set<number>, Set<number>] => {
  // classify vertices based on the number of neighbors to identify corners and edges
  const edges = new Set<number>()
  const corners = new Set<number>()

  for (const vertex of vertices) {
    const vertexNeighbors = getWithCertainty(map, vertex)
    if (vertexNeighbors.length === 3) {
      edges.add(vertex)
    } else if (vertexNeighbors.length === 2) {
      corners.add(vertex)
    }
  }

  return [corners, edges]
}

const layoutGrid = (map: AdjacencyMap, isTest: boolean): [number[][], Coordinate[]] => {
  // get all vertices
  const vertices = Array.from(map.keys())

  // determine the side length of the grid based on the number of vertices
  // and then identify corners and edges based on the number of neighbors
  const sideLength = Math.floor(Math.sqrt(vertices.length))
  const [corners, edges] = getCornersAndEdges(map, vertices)

  // create the grid
  const grid = Array.from({ length: sideLength }, () => Array<number>(sideLength).fill(0))
  // create the container for the found coordinates
  // three for the anchor vertices and one forthe target vertex
  const coordinates: Coordinate[] = Array.from<Coordinate>({ length: 4 }).fill([0, 0])

  // picking one of the corners as the starting point
  let current = corners.values().next().value as number

  const seen = new Set<number>()

  for (let rowIndex = 0; rowIndex < sideLength; rowIndex++) {
    const prevRow = grid?.[rowIndex - 1]
    const currentRow = grid[rowIndex]

    for (let colIndex = 0; colIndex < sideLength; colIndex++) {
      seen.add(current)
      currentRow[colIndex] = current

      if (current === getTargetVertex(isTest)) {
        coordinates[coordinates.length - 1] = [rowIndex, colIndex]
      }

      if (anchorVertices.includes(current)) {
        coordinates[current - 1] = [rowIndex, colIndex]
      }

      const neighbors = getWithCertainty(map, current)

      if (colIndex === 0) {
        // if we're at the first column, we want to pick a neighbor that is not seen yet
        // and is not a corner or edge unless we're at the first or last row
        current = findWithCertainty(
          neighbors,
          (n) =>
            !seen.has(n) &&
            (rowIndex !== 0 && rowIndex !== sideLength - 1
              ? !corners.has(n) && !edges.has(n)
              : true),
        )
      } else if (colIndex === sideLength - 1) {
        // if we're at the last column, we want to pick the other neighbor
        // of the first element in the current row
        if (rowIndex !== sideLength - 1) {
          current = findWithCertainty(getWithCertainty(map, currentRow[0]), (n) => !seen.has(n))
        }
      } else if (prevRow) {
        // if we're not at the first or last column, and there is a previous row,
        // we want to pick a neighbor that is connected to the element above and to the right
        const aboveRight = prevRow[colIndex + 1]
        const aboveRightNeighbors = getWithCertainty(map, aboveRight)
        current = findWithCertainty(
          neighbors,
          (n) => !seen.has(n) && aboveRightNeighbors.includes(n),
        )
      } else {
        // if we're not at the first column and there is no previous row,
        // we want to pick a neighbor that is a corner or edge and not seen yet
        current = findWithCertainty(
          neighbors,
          (n) => !seen.has(n) && (corners.has(n) || edges.has(n)),
        )
      }
    }
  }

  return [grid, coordinates]
}

const parseInput = (input: string, isTest: boolean): [number[][], Coordinate[]] => {
  const baseArray = input.split('\n')

  // convert the set of connections to an adjacency list for easier graph traversal
  const adjacencyMap = new Map<number, number[]>()
  for (const line of baseArray) {
    const [a, bs] = line.split('-')
    const numA = Number(a)
    const numBs = bs.split(',').map(Number)

    for (const numB of numBs) {
      if (!adjacencyMap.has(numA)) adjacencyMap.set(numA, [])
      if (!adjacencyMap.has(numB)) adjacencyMap.set(numB, [])

      getWithCertainty(adjacencyMap, numA).push(numB)
      getWithCertainty(adjacencyMap, numB).push(numA)
    }
  }

  return layoutGrid(adjacencyMap, isTest)
}

const calculateVectors = (coordinates: Coordinate[]): Coordinate[] => {
  const vectors: Coordinate[] = []
  for (let i = 0; i < coordinates.length - 1; i++) {
    const [x1, y1] = coordinates[i]
    const [x2, y2] = coordinates[i + 1]
    vectors.push([x2 - x1, y2 - y1])
  }
  return vectors
}

const properlyOrientCoordinates = (
  foundCoordinates: Coordinate[],
  actualCoordinates: Coordinate[],
) => {
  // first calculate the expected vector sequence from the actual coordinates
  // and use a string for quick comparison
  const expected = calculateVectors(actualCoordinates).flat().join()

  // find the symmetry transformation that makes the first three found coordinates match the expected vectors
  const foundAnchorCoordinates = foundCoordinates.slice(0, 3)
  const transform = transforms.find((transform) => {
    const transformedCoordinates = foundAnchorCoordinates.map(transform)
    return calculateVectors(transformedCoordinates).flat().join() === expected
  })

  if (!transform) {
    throw new Error('No orientation matches the actual coordinates')
  }

  // apply the found transformation to all coordinates
  for (const [index, coord] of foundCoordinates.entries()) {
    foundCoordinates[index] = transform(coord)
  }
}

const properlyOffsetTarget = (foundCoordinates: Coordinate[], actualCoordinates: Coordinate[]) => {
  const [fx, fy] = foundCoordinates[0]
  const [ax, ay] = actualCoordinates[0]
  const offsetX = ax - fx
  const offsetY = ay - fy

  const target = foundCoordinates[foundCoordinates.length - 1]
  return [target[0] + offsetX, target[1] + offsetY]
}

const part1 = (grid: number[][]): number => {
  const halfLength = Math.floor(grid.length / 2)
  return grid[halfLength][halfLength]
}

const part2 = (foundCoordinates: Coordinate[], actualCoordinates: Coordinate[]): string => {
  // first we need to properly orient the target coordinate
  properlyOrientCoordinates(foundCoordinates, actualCoordinates)

  // then we need to see if we have to offset the grid to match the actual coordinates
  // and join as a string for the answer
  return properlyOffsetTarget(foundCoordinates, actualCoordinates).join(',')
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 6 : 1562,
    part2: params.isTest ? '12,22' : '33,38',
  }

  const [grid, foundCoordinates] = parseInput(await getInput(params), params.isTest)
  const actualCoordinates = getActualCoordinates(params.isTest)

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? part1(grid) : undefined,
    answer2:
      params.part === 'all' || params.part === 2
        ? part2(foundCoordinates, actualCoordinates)
        : undefined,
    solution,
  })
}
