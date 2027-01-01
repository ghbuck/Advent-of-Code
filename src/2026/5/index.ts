import { reachable, statesAfter } from '#utils/algorithms/reachable.ts'
import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

type ButtonFunction = (a: number) => number

const parseInput = (input: string): ButtonFunction[] => {
  const baseArray = input.split(' ')
  const output: ButtonFunction[] = []

  for (const str of baseArray) {
    // take off the brackets
    const cleanedStr = str.slice(1, -1)

    // octal conversion
    if (cleanedStr === 'oct') {
      output.push((a: number) => Number(a.toString(8)))

      // backspace operation
    } else if (cleanedStr === 'bksp') {
      output.push((a: number) => Math.floor(a / 10))

      // multiplication operation
    } else if (cleanedStr.startsWith('*')) {
      const [, operand] = cleanedStr.split('*')
      output.push((a: number) => a * Number(operand))

      // division operation
    } else if (cleanedStr.startsWith('/')) {
      const [, operand] = cleanedStr.split('/')
      output.push((a: number) => Math.floor(a / Number(operand)))

      // replacement operation follows next
    } else if (cleanedStr.includes('->')) {
      const [out, inp] = cleanedStr.split('->')
      output.push((a: number) =>
        a === 0 ? Number(inp) : Number(a.toString(10).replaceAll(out, inp)),
      )

      // append operation
    } else {
      output.push((a: number) => (a === 0 ? Number(cleanedStr) : Number(`${a}${cleanedStr}`)))
    }
  }

  return output
}

const part1 = (buttons: ButtonFunction[]): number => {
  const results = statesAfter(0, (value) => buttons.map((press) => press(value)), 3)
  return [...results].reduce((total, value) => total + value, 0)
}

const part2 = (buttons: ButtonFunction[]): number => {
  const results = reachable(
    0,
    (value) => buttons.map((press) => press(value)),
    (value) => value <= 9999,
  )
  return [...results].reduce((total, value) => total + value, 0)
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 4268 : 21813,
    part2: params.isTest ? 35332647 : 41811222,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? part1(input) : undefined,
    answer2: params.part === 'all' || params.part === 2 ? part2(input) : undefined,
    solution,
  })
}
