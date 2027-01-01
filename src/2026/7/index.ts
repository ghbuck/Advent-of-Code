import { getInput } from '#utils/files/index.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'

interface EquationParams {
  terms: Map<string, number>
  value: {
    x: number
    y: number
  }
}

type StoredNodes = Map<string, EquationParams>

const parseInput = (input: string): EquationParams[] => {
  const lines = input.split('\n').map((line) => line.split(' is '))

  // Parse the input lines into structured equation parameters. There are duplicate
  // nodes in the input, so this is just a 1:1 input-to-equation mapping for now
  const equations: EquationParams[] = []

  for (const line of lines) {
    const [nodeName, value] = line
    if (!nodeName || !value) {
      throw new Error(`Invalid input line: ${line.join(' is ')}`)
    }

    // Extract xAndY from the value string
    // It can be either a coordinate pair or a vector relative to another node
    const xAndY = value
      .match(/([+-]?\d+,[+-]?\d+)/)?.[0]
      ?.split(',')
      .map(Number) as number[]
    const relatives = value.match(/[A-Z]+/g) || []

    // Determine the type of location specification and create the right equation object
    // We use -1 for the node being solved to make identification easier in the equations
    // This also allows us to consistently represent all equations in the form:
    // 0 = terms + value

    // Node is specified with an absolute location using 'at'
    // Solved by equation: 0 = value - node
    if (value.includes('at')) {
      equations.push({ terms: new Map([[nodeName, -1]]), value: { x: xAndY[0], y: xAndY[1] } })
      continue
    }

    // Solved by equation: 0 = relative + vector - node
    if (value.includes('from')) {
      const relative = relatives[0]
      if (!relative) {
        throw new Error(`Relative node not found in line: ${line.join(' is ')}`)
      }

      equations.push({
        terms: new Map([
          [nodeName, -1],
          [relative, 1],
        ]),
        value: { x: xAndY[0], y: xAndY[1] },
      })
      continue
    }

    // Solved by equation: 0 = 0.5*relative1 + 0.5*relative2 - node, or 0 = (relative1 + relative2) / 2 - node
    if (value.includes('between')) {
      const [relative1, relative2] = relatives
      if (!relative1 || !relative2) {
        throw new Error(`Relative nodes not found in line: ${line.join(' is ')}`)
      }

      if (relative1 === relative2) {
        // If both relatives are the same, we treat it as a single relative with full weight.
        equations.push({
          terms: new Map([
            [nodeName, -1],
            [relative1, 1],
          ]),
          value: { x: 0, y: 0 },
        })
      } else {
        equations.push({
          terms: new Map([
            [nodeName, -1],
            [relative1, 0.5],
            [relative2, 0.5],
          ]),
          value: { x: 0, y: 0 },
        })
      }
    }
  }

  return equations
}

const doSubstitution = (
  termName: string,
  current: EquationParams,
  storedNodes: Map<string, EquationParams>,
) => {
  // Substitute the stored node's terms into the current equation for the given term name.
  const storedNode = storedNodes.get(termName)
  if (!storedNode) {
    return
  }

  // Get the coefficient of the term in the current equation that we are
  // going to substitute and remove it from the current terms.
  const currentCoefficient = current.terms.get(termName)
  if (currentCoefficient === undefined) {
    return
  }
  current.terms.delete(termName)

  // Substitute the stored terms into the current terms using
  // the current coefficient as a multiplier.
  for (const [key, value] of storedNode.terms.entries()) {
    const oldValue = current.terms.get(key) ?? 0
    const newValue = oldValue + currentCoefficient * value

    // If the term's coefficient is effectively zero, remove it
    // from the terms to simplify the equation.
    if (Math.abs(newValue) < 1e-9) {
      current.terms.delete(key)
    } else {
      current.terms.set(key, newValue)
    }
  }

  // Substitute the stored node's value into the current value using the current coefficient.
  current.value.x += currentCoefficient * storedNode.value.x
  current.value.y += currentCoefficient * storedNode.value.y
}

const processInput = (processedInput: EquationParams[]): StoredNodes => {
  // We store processed nodes here. They can be in-flight. The solved marker is when
  // `Object.keys(item.terms) === 0`, then `value` contains the solved coordinates for that node
  const storedNodes = new Map<string, EquationParams>()

  // We walk through the equations once. As we get further in,
  // the flood of answered nodes will grow as we back fill.
  for (const params of processedInput) {
    for (const termName of params.terms.keys()) {
      doSubstitution(termName, params, storedNodes)
    }

    // If all terms have been substituted and the equation is solved, skip further processing.
    if (params.terms.size === 0) {
      continue
    }

    // Find the pivot term with the largest absolute coefficient to store as a solved node.
    let pivotTerm = ''
    let pivotCoefficient = 0
    for (const [key, value] of params.terms.entries()) {
      if (Math.abs(value) > Math.abs(pivotCoefficient)) {
        pivotTerm = key
        pivotCoefficient = value
      }
    }

    // Remove the pivot term from the current equation
    params.terms.delete(pivotTerm)

    // Normalize the remaining terms and value by the negative pivot coefficient.
    for (const [key, value] of params.terms.entries()) {
      params.terms.set(key, value / -pivotCoefficient)
    }
    params.value.x /= -pivotCoefficient
    params.value.y /= -pivotCoefficient

    // Store the pivot term as a solved node and propagate its value to other stored nodes.
    storedNodes.set(pivotTerm, params)
    for (const row of storedNodes.values()) {
      doSubstitution(pivotTerm, row, storedNodes)
    }
  }

  return storedNodes
}

const findLocation = (storedNodes: StoredNodes, locationName: string): string => {
  const node = storedNodes.get(locationName)
  // If we get here and the node isn't stored or solved, then we have a bug.
  // Return a blank string to indicate the location couldn't be found.
  if (!node || node.terms.size !== 0) {
    return ''
  }

  return `${Math.round(node.value.x)},${Math.round(node.value.y)}`
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? '10185,13797' : '18916,12073',
    part2: params.isTest ? undefined : '17483,13992',
  }

  const input = parseInput(await getInput(params))
  const processedInput = processInput(input)

  printAnswers({
    params,
    answer1:
      params.part === 'all' || params.part === 1
        ? findLocation(processedInput, 'SHOVEL')
        : undefined,
    answer2:
      params.part === 'all' || params.part === 2 ? findLocation(processedInput, 'X') : undefined,
    solution,
  })
}
