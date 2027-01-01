import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

const ILLEGIBLE_MARK = '?'

const parseInput = (input: string): string[][] => {
  const baseArray = input.split('\n').map((line: string) => line.split(''))
  return baseArray
}

const findShortestRepresentation = (barcode: string[]): Promise<number> => {
  return new Promise((resolve) => {
    // we're going to try the shortest length possible (1) and
    // keep going up until we find a length that works
    for (let length = 1; ; length++) {
      // initialize the shortest representation array with undefined values
      const shortestRep = Array.from<string>({ length })

      // tryAgain is our break indicator
      let tryAgain = false

      // iterate over each character in the barcode
      for (const [index, char] of barcode.entries()) {
        // skip illegible characters
        if (char === ILLEGIBLE_MARK) {
          continue
        }

        // use the modulo operation to find the corresponding index
        // in the shortest representation
        const repIndex = index % length
        const repChar = shortestRep[repIndex]

        // if the character matches the one in the shortest representation, continue
        if (char === repChar) {
          continue
        }

        // if there's a conflict with the existing character in the
        // shortest representation, mark tryAgain as true and break
        if (repChar && repChar !== char) {
          tryAgain = true
          break
        }

        // if there's no conflict, set the character in the shortest representation
        shortestRep[repIndex] = char
      }

      // if we didn't encounter any conflicts, we've found the shortest representation
      if (!tryAgain) {
        resolve(length)
        return
      }
    }
  })
}

const part1 = async (input: string[][]): Promise<number> => {
  const results = await Promise.all(input.map(findShortestRepresentation))
  return results.reduce((acc, val) => acc + val, 0)
}

const part2 = async (input: string[][]): Promise<number> => {
  const largeBarcode = input.flat()
  return await findShortestRepresentation(largeBarcode)
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 16 : 7971,
    part2: params.isTest ? 16 : 1655,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? await part1(input) : undefined,
    answer2: params.part === 'all' || params.part === 2 ? await part2(input) : undefined,
    solution,
  })
}
