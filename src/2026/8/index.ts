import { RunParams, Solution } from '@utils/dataTypes/index.js'
import { getInput } from '@utils/files/index.js'
import { printAnswers } from '@utils/printing/index.js'

interface Params {
  seed: string
  startIndex: number
  endIndex: number
}

const parseInput = (input: string): Params => {
  const params: Params = {
    seed: '',
    startIndex: 0,
    endIndex: 0,
  }

  for (const [index, line] of input.split('\n').entries()) {
    const [, part] = line.split(': ')
    if (index === 0) {
      params.seed = part
    } else if (index === 1) {
      params.startIndex = Number(part) - 1
    } else if (index === 2) {
      params.endIndex = params.startIndex + Number(part)
    }
  }

  return params
}

const part1 = (params: Params) => {
  let string = params.seed
  for (let i = 1; string.length <= params.endIndex; i++) {
    const start = i - 1
    const end = start + i

    const portion = string.slice(start, end).split('')
    string += portion.reverse().join('')
  }

  return string.slice(params.startIndex, params.endIndex)
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 'dceacbed' : 'wsqgsvgdwsvmtdws',
    part2: params.isTest ? undefined : undefined,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? part1(input) : undefined,
    answer2: params.part === 'all' || params.part === 2 ? undefined : undefined,
    solution,
  })
}
