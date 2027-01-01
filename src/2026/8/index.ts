import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

interface Params {
  seed: string
  startIndex: number
  length: number
}

const parseInput = (input: string): Params => {
  const params: Params = {
    seed: '',
    startIndex: 0,
    length: 0,
  }

  for (const [index, line] of input.split('\n').entries()) {
    const [, part] = line.split(': ')
    if (index === 0) {
      params.seed = part
    } else if (index === 1) {
      params.startIndex = Number(part)
    } else if (index === 2) {
      params.length = Number(part)
    }
  }

  return params
}

const part1 = (params: Params) => {
  /**
   *
   * Because this is a triangular sequence, we can start at the starting index and use
   * formulas to find the corresponding index in the seed
   *
   * Triangular number formula:
   *   T(n) = n * (n + 1) / 2
   *
   * If we use T(n) = i for simplicity, then:
   *
   *   i = n * (n + 1) / 2
   *   2i = n * (n + 1)
   *   n^2 + n - 2i = 0
   *   n = (-1 ± √(1 + 8i)) / 2
   *
   * And we can drop negative numbers because n must be non-negative, so
   *
   *   n = (-1 + √(1 + 8i)) / 2
   *
   * So what we need to do is iterate over the indicies that are used for the password
   * and then walk back up the triangle to find their seed index
   */
  const startIndex = params.startIndex
  const endIndex = startIndex + params.length - 1
  const seedLength = params.seed.length

  let password = ''
  for (let pIndex = startIndex; pIndex <= endIndex; pIndex++) {
    let prevIndex = pIndex

    while (prevIndex > seedLength) {
      // We subtract the seed length to align ourselves with the triangle indices
      prevIndex -= seedLength
      // We calculate the row in the triangle that prevIndex belongs to after the shift
      const n = Math.ceil((Math.sqrt(1 + 8 * prevIndex) - 1) / 2)
      // We find the start index of this row in the triangle
      const start = ((n - 1) * n) / 2
      // We calculate the offset of prevIndex within this row
      // the rows are reversed, so we calculate the offset from the end of the row
      const offset = start + n - prevIndex
      // We update prevIndex to the new position within the triangle row
      prevIndex = n + offset
    }

    // At this point, prevIndex is within the seed length, so we can safely index into the seed
    password += params.seed[prevIndex - 1]
  }

  return password
}

const part2 = (params: Params) => {
  params.startIndex += 1e14

  return part1(params)
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 'dceacbed' : 'wsqgsvgdwsvmtdws',
    part2: params.isTest ? 'edebcaac' : 'qgmtddgvmtdwsqgm',
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? part1(input) : undefined,
    answer2: params.part === 'all' || params.part === 2 ? part2(input) : undefined,
    solution,
  })
}
