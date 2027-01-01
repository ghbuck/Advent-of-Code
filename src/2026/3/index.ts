import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

const TREE = '#'
const EMPTY = '.'

type ForestItem = typeof TREE | typeof EMPTY
type Forest = ForestItem[][]

type ForestPoint = [number, number]
type Vector = [number, number]

const parseInput = (input: string): Forest => {
  const baseArray = input.split('\n').map((line: string) => line.split('') as ForestItem[])
  return baseArray
}

const parseSquare = async (forest: Forest, cellPoint: ForestPoint, u: Vector): Promise<number> => {
  return new Promise((resolve) => {
    const [rowIndex, colIndex] = cellPoint

    // decompose the vector into two perpendicular components for the square's sides
    const v = [u[1], -u[0]]

    const cornerPoints = [
      cellPoint,
      cellPoint.map((value, i) => value + v[i]),
      cellPoint.map((value, i) => value + u[i]),
      cellPoint.map((value, i) => value + u[i] + v[i]),
    ]

    // skip if any corner is out of bounds
    if (
      cornerPoints.some(([r, c]) => r < 0 || r >= forest.length || c < 0 || c >= forest[0].length)
    ) {
      resolve(0)
      return
    }

    const cornerItems = new Set([
      forest[rowIndex][colIndex],
      forest[cornerPoints[1][0]][cornerPoints[1][1]],
      forest[cornerPoints[2][0]][cornerPoints[2][1]],
      forest[cornerPoints[3][0]][cornerPoints[3][1]],
    ])

    // a set of corners is valid if and only if all corners are trees
    if (cornerItems.size === 1 && cornerItems.has(TREE)) {
      resolve(1)
      return
    }

    resolve(0)
  })
}

const parseRow = async (
  forest: Forest,
  p2Vectors: Vector[][],
  rowIndex: number,
  doRotate?: boolean,
): Promise<number> => {
  // short-circuit if we're at the last row, no groups can be formed downward
  if (rowIndex === forest.length - 1) {
    return 0
  }

  // get the vectors for the current row, potentially adding rotated vectors if needed
  const rowVectors = [...p2Vectors[rowIndex]]

  // the starting row will limit how big a square can be in the downward direction
  const maxSideLength = forest.length - rowIndex

  if (doRotate) {
    const additionalVectors: Vector[] = []
    for (const [, p2Col] of rowVectors) {
      // valid ranges
      for (let newRowIndex = 1; newRowIndex + rowIndex < forest.length; newRowIndex++) {
        // check the newRowIndex against the p2Col as a right triangle with the max side length
        // b/c a^2 + b^2 must be less than maxSideLength^2 for the square to fit
        if (newRowIndex + p2Col > maxSideLength) {
          continue
        }

        additionalVectors.push([newRowIndex, p2Col])
      }
    }
    rowVectors.push(...additionalVectors)
  }

  // iterate over the row and count groups based on some condition
  let numGroups = 0

  const forestRow = forest[rowIndex]
  for (const [colIndex, cell] of forestRow.entries()) {
    if (
      // skip cells that are not trees
      cell === EMPTY ||
      // if we're at the last column, no groups can be formed to the right
      colIndex === forestRow.length - 1
    ) {
      continue
    }

    // first identify the locked corner and get it's vectors
    const cellPoint: ForestPoint = [rowIndex, colIndex]

    // then parse each potential square defined by the locked corner and a vector
    const results = await Promise.all(
      rowVectors.map((vector) => parseSquare(forest, cellPoint, vector)),
    )
    numGroups += results.reduce((acc, val) => acc + val, 0)
  }

  return numGroups
}

const runParsing = async (
  forest: Forest,
  p2Vectors: Vector[][],
  doRotate: boolean,
): Promise<number> => {
  return Promise.all(
    forest.map((_, rowIndex) => parseRow(forest, p2Vectors, rowIndex, doRotate)),
  ).then((results) => results.reduce((acc, val) => acc + val, 0))
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 5 : 411,
    part2: params.isTest ? 6 : 2730,
  }

  const forest = parseInput(await getInput(params))

  // generate potential vectors for the second point of the squares
  const maxSideLength = forest.length - 1
  const p2Vectors = Array.from({ length: forest.length })
    .fill(null)
    .map((_, i) => Array.from({ length: maxSideLength - i }, (_, j): Vector => [0, j + 1]))

  printAnswers({
    params,
    answer1:
      params.part === 'all' || params.part === 1
        ? await runParsing(forest, p2Vectors, false)
        : undefined,
    answer2:
      params.part === 'all' || params.part === 2
        ? await runParsing(forest, p2Vectors, true)
        : undefined,
    solution,
  })
}
