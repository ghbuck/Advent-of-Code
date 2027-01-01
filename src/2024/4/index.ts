import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import { checkForX_MAS } from './x-masFunctions.ts'
import { checkForXMAS } from './xmasFunctions.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 18 : 2434,
    part2: params.isTest ? 9 : 1835,
  }

  const input = await getInput(params)
  const inputArray = input.split('\n').map((row: string) => row.split(''))

  printAnswers({
    params,
    answer1: checkForXMAS(inputArray),
    answer2: checkForX_MAS(inputArray),
    solution,
  })
}
