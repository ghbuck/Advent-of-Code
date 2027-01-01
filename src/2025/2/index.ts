import { isRepeatingPattern, isSimpleRepeatingPattern } from '#utils/algorithms/index.ts'
import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

const parseInput = (input: string): number[][] => {
  const baseArray = input
    .split(/\s*,\s*/)
    .map((line: string) => line.split('-').map((item) => Number(item)))
  return baseArray
}

const collectAndSumInvalidIds = (input: number[][], part: 1 | 2): number => {
  const invalidIds: number[] = []

  for (const [rangeStart, rangeEnd] of input) {
    for (let id = rangeStart; id <= rangeEnd; id++) {
      const idString = String(id)

      if (part === 1 && isSimpleRepeatingPattern(idString, 2)) {
        invalidIds.push(id)
      }

      if (part === 2 && isRepeatingPattern(idString)) {
        invalidIds.push(id)
      }
    }
  }

  return invalidIds.reduce((acc, val) => acc + val, 0)
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 1227775554 : 15873079081,
    part2: params.isTest ? 4174379265 : 22617871034,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1:
      params.part === 'all' || params.part === 1 ? collectAndSumInvalidIds(input, 1) : undefined,
    answer2:
      params.part === 'all' || params.part === 2 ? collectAndSumInvalidIds(input, 2) : undefined,
    solution,
  })
}
