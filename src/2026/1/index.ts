import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

const parseInput = (input: string): number[] => {
  const baseArray = input.split('\n').map(Number)

  const map: Record<number, number> = {}
  for (const num of baseArray) {
    map[num] = (map[num] ?? 0) + 1
  }

  return baseArray
    .sort((a, b) => map[b] - map[a])
    .filter((item, index, array) => index === array.indexOf(item))
}

const part1 = (input: number[]): number => {
  return input.slice(0, 3).reduce((acc, num) => acc * num, 1)
}

const part2 = (input: number[]): number => {
  return input.splice(-3).reduce((acc, num) => acc * num, 1)
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 186276 : 134626765,
    part2: params.isTest ? 193050 : 220355787,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? part1(input) : undefined,
    answer2: params.part === 'all' || params.part === 2 ? part2(input) : undefined,
    solution,
  })
}
