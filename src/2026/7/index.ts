import { RunParams, Solution } from '@utils/dataTypes/index.js'
import { getInput } from '@utils/files/index.js'
import { printAnswers } from '@utils/printing/index.js'

type Coordinate = [number, number]
type LocationFn = () => Coordinate

interface Node {
  coordinates: Coordinate | undefined
  relatives: string[]
  getLocation: LocationFn
}
type NodeMap = Map<string, Node>

const getNodeFromMap = (nodeMap: NodeMap, nodeName: string): Node => {
  const node = nodeMap.get(nodeName)
  if (!node) {
    throw new Error(`Node not found in map: ${nodeName}`)
  }
  return node
}

const getLocationByVector = (nodeMap: NodeMap, relatives: string[], vector: Coordinate): Coordinate => {
  const relative = relatives[0]
  if (!relative) {
    throw new Error(`Only one relative must be specified for vector location: ${relatives.join(', ')}`)
  }

  const node = getNodeFromMap(nodeMap, relative)

  const relativeCoordinates = node.getLocation()
  if (!relativeCoordinates) {
    throw new Error(`Relative coordinates not found for node: ${relative}`)
  }

  return [relativeCoordinates[0] + vector[0], relativeCoordinates[1] + vector[1]]
}

const getLocationBetween = (nodeMap: NodeMap, relatives: string[]): Coordinate => {
  const relative1 = relatives[0]
  const relative2 = relatives[1]
  if (!relative1 || !relative2) {
    throw new Error(`Two relatives must be specified for between location: ${relatives.join(', ')}`)
  }

  const node1 = getNodeFromMap(nodeMap, relative1)
  const node2 = getNodeFromMap(nodeMap, relative2)

  const coordinates1 = node1.getLocation()
  if (!coordinates1) {
    throw new Error(`Relative coordinates not found for node: ${relative1}`)
  }
  const coordinates2 = node2.getLocation()
  if (!coordinates2) {
    throw new Error(`Relative coordinates not found for node: ${relative2}`)
  }

  return [(coordinates1[0] + coordinates2[0]) / 2, (coordinates1[1] + coordinates2[1]) / 2]
}

const parseInput = (input: string): NodeMap => {
  const lines = input.split('\n').map((line) => line.split(' is '))

  const definedNodes = new Set<string>(lines.map((line) => line[0]))
  const seenNodes = new Set<string>()
  const duplicatedNodes = new Set<string>()
  const missingNodes = new Set<string>()

  const nodeMap: NodeMap = new Map<string, Node>()

  for (const line of lines) {
    const [nodeName, value] = line
    if (!nodeName || !value) {
      throw new Error(`Invalid input line: ${line.join(' is ')}`)
    }

    // There's some nasty trickery going on, with some nodes defined twice…
    let isDuplicate = false
    if (seenNodes.has(nodeName)) {
      duplicatedNodes.add(nodeName)
      isDuplicate = true
    } else {
      seenNodes.add(nodeName)
    }

    // Extract xAndY from the value string
    // It can be either a coordinate pair or a vector relative to another node
    const xAndY = value
      .match(/([+-]?\d+,[+-]?\d+)/)?.[0]
      ?.split(',')
      .map(Number) as Coordinate
    const relatives = value.match(/[A-Z]+/g) || []

    // Check for missing nodes
    for (const relative of relatives) {
      if (!definedNodes.has(relative)) {
        missingNodes.add(relative)
      }
    }

    // Create a new node object with initial coordinates and relatives
    // This matches the 'at' pattern
    const node: Node = {
      coordinates: xAndY,
      relatives,
      getLocation: () => xAndY,
    }

    // FFor 'from' and 'between' patterns, override the default accordingly
    if (value.includes('from')) {
      node.coordinates = undefined
      node.getLocation = () => {
        if (!node.coordinates) {
          node.coordinates = getLocationByVector(nodeMap, relatives, xAndY)
        }
        return node.coordinates
      }
    } else if (value.includes('between')) {
      node.coordinates = undefined
      node.getLocation = () => {
        if (!node.coordinates) {
          node.coordinates = getLocationBetween(nodeMap, relatives)
        }
        return node.coordinates
      }
    }

    if (isDuplicate) {
      const oldLocation = node.getLocation.bind(node)
      const otherNode = getNodeFromMap(nodeMap, nodeName)

      node.getLocation = () => {
        const location = oldLocation()
        if (!location) {
          return otherNode.getLocation()
        }
        return location
      }
    }

    nodeMap.set(nodeName, node)
  }

  return nodeMap
}

const findLocation = (nodeMap: NodeMap, locationName: string): string => {
  const node = getNodeFromMap(nodeMap, locationName)

  const location = node.getLocation()
  if (!location) {
    throw new Error(`${locationName} coordinates not found`)
  }

  return `${location[0]},${location[1]}`
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? '10185,13797' : '18916,12073',
    part2: params.isTest ? undefined : undefined,
  }

  const input = parseInput(await getInput(params))

  printAnswers({
    params,
    answer1: params.part === 'all' || params.part === 1 ? findLocation(input, 'SHOVEL') : undefined,
    answer2: params.part === 'all' || params.part === 2 ? findLocation(input, 'X') : undefined,
    solution,
  })
}
