import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

const parseInput = (input: string): string[][] => {
  const baseArray = input.split('\n').map((line: string) => line.split(''))
  return baseArray
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? undefined : undefined,
    part2: params.isTest ? undefined : undefined,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? undefined : undefined,
    answer2: params.part === 'all' || params.part === 2 ? undefined : undefined,
    solution,
  })
}
