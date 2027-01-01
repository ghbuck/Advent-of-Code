import { beforeEach, describe, expect, test } from 'vitest'
import { Grid } from '#utils/models/Grid.ts'
import { testStringGrid } from './testData/grid.ts'
import type { Point } from '#utils/dataTypes/index.ts'
import type { IGrid } from '#utils/models/Grid.ts'

describe('Grid model tests', () => {
  const constructorArgs: IGrid<string> = {
    input: testStringGrid.trim(),
    splitter1: '\n',
    splitter2: '',
    typeConstructor: String,
  }
  let grid: Grid<string> | undefined

  const testArray = constructorArgs.input.split('\n').map((row: string) => row.split(''))

  const numTestRows = testArray.length
  const numTestCols = testArray[0].length

  const randomRowIndex = Math.floor(Math.random() * numTestRows)
  const randomColIndex = Math.floor(Math.random() * numTestCols)
  const randomPoint: Point = {
    x: randomColIndex,
    y: randomRowIndex,
  }

  const testItem = testArray[randomRowIndex][randomColIndex]

  describe('Constructor tests', () => {
    beforeEach(() => {
      if (grid !== undefined) {
        grid = undefined
      }
    })

    test('Test undefined args constructor', () => {
      grid = new Grid<string>()
      expect(grid).toBeDefined()
      expect(grid.getUniqueItems().size).toEqual(0)
    })

    test('Test defined args constructor', () => {
      grid = new Grid<string>(constructorArgs)
      expect(grid).toBeDefined()

      const gridMatrix = grid.getRowCount() * grid.getColumnCount()
      const arrayMatrix = numTestRows * numTestCols
      expect(gridMatrix).toEqual(arrayMatrix)
    })

    test('Test setGrid(args) constructing', () => {
      grid = new Grid<string>()
      expect(grid).toBeDefined()
      expect(grid.getUniqueItems().size).toEqual(0)

      grid.setGrid(constructorArgs)
      expect(grid).toBeDefined()

      const gridMatrix = grid.getRowCount() * grid.getColumnCount()
      const arrayMatrix = numTestRows * numTestCols
      expect(gridMatrix).toEqual(arrayMatrix)
    })
  })

  describe('Data tests', () => {
    beforeEach(() => {
      grid = new Grid<string>(constructorArgs)
    })

    describe('Get method tests', () => {
      test('getRow(\\d) returns the same values an array[\\d][x] lookup', () => {
        if (grid === undefined) throw new Error('Test grid is undefined')

        for (const [index, row] of testArray.entries()) {
          const gridRow = index + 1
          expect(grid.getRow(gridRow).flat()).toEqual(row)
        }
      })

      test('getColumn(\\d) returns the same values an array[y][\\d] lookup', () => {
        if (grid === undefined) throw new Error('Test grid is undefined')

        for (let colIndex = 0; colIndex < numTestCols; ++colIndex) {
          const col = testArray.map((row: string[]) => row[colIndex])
          const gridCol = colIndex + 1
          expect(grid.getColumn(gridCol).flat()).toEqual(col)
        }
      })

      test('getCellItems() returns the same value as array[y][x] lookup', () => {
        if (grid === undefined) throw new Error('Test grid is undefined')

        const gridItem = grid.getCellItems(randomPoint)

        expect(gridItem?.join('')).toEqual(testItem)
      })
    })

    describe('Put and delete method tests', () => {
      test('deleteItems(point) correctly removes a cell item', () => {
        if (grid === undefined) throw new Error('Test grid is undefined')

        grid.deleteItems(randomPoint)
        expect(grid.getCellItems(randomPoint)).toBeUndefined()
      })

      test('deleteItem(item, point) correctly removes a cell item', () => {
        if (grid === undefined) throw new Error('Test grid is undefined')

        const newItem = '👋'

        grid.putItem(newItem, randomPoint)
        grid.deleteItem(testItem, randomPoint)

        const gridItem = grid.getCellItems(randomPoint)
        expect(gridItem?.join('')).toEqual(newItem)
      })

      test('putItem(point) successfully inserts an item', () => {
        if (grid === undefined) throw new Error('Test grid is undefined')

        grid.deleteItems(randomPoint)

        const newItem = '👋'
        grid.putItem(newItem, randomPoint)

        expect(grid.getCellItems(randomPoint)?.join('')).toEqual(newItem)
      })
    })

    describe('Find method tests', () => {
      test('findPoints(item) returns same points as finding with an array loop', () => {
        if (grid === undefined) throw new Error('Test grid is undefined')

        const arrayTuples: [number, number][] = []
        const gridTuples: [number, number][] = []

        for (const [rowIndex, row] of testArray.entries()) {
          for (const [colIndex, item] of row.entries()) {
            if (item === testItem) {
              arrayTuples.push([colIndex, rowIndex])
            }
          }
        }

        const gridPoints = grid.findPoints(testItem)
        for (const point of gridPoints) {
          gridTuples.push([point.x, point.y])
        }

        expect(gridTuples.length).toEqual(arrayTuples.length)
        expect(gridTuples.join('')).toEqual(arrayTuples.join(''))
      })
    })
  })

  describe('Sparse and edge case tests', () => {
    const build = (input: string) =>
      new Grid<string>({ input, splitter1: '\n', splitter2: '', typeConstructor: String })

    test('addRow() keeps the existing last cell', () => {
      const grid = build('ab\ncd')

      grid.addRow(['e', 'f'])

      expect([1, 2, 3].map((row) => grid.getRow(row).flat().join(''))).toEqual(['ab', 'cd', 'ef'])
    })

    test('putItem() by key on an empty cell derives its point', () => {
      const grid = new Grid<string>()
      grid.setBounds({ max: { x: 2, y: 2 } })

      grid.putItem('a', 6)

      expect(grid.findPoint('a')).toEqual({ x: 2, y: 1 })
    })

    test('mapTheNeighborhood() finds the cell below on a sparse grid', () => {
      const grid = new Grid<string>()
      grid.setBounds({ max: { x: 2, y: 2 } })

      expect(grid.mapTheNeighborhood(2).get('below')).toEqual(5)
    })

    test('getCellKey() returns undefined outside the bounds', () => {
      expect(build('ab\ncd').getCellKey({ x: 2, y: 0 })).toBeUndefined()
    })

    test('findRegions() keeps perimeter and sides non-negative with diagonals', () => {
      const { regions } = build('aaa\naaa\naaa').findRegions('a', true)

      expect(regions).toEqual([expect.objectContaining({ area: 9, perimeter: 12, sides: 4 })])
    })

    test('findRegions() does not connect cells through a different item', () => {
      const grid = build('ab\n.b')
      grid.putItem('a', { x: 1, y: 0 })
      grid.deleteItem('a', { x: 0, y: 0 })
      grid.putItem('a', { x: 0, y: 0 })
      grid.putItem('b', { x: 0, y: 0 })
      grid.putItem('b', { x: 0, y: 1 })

      const { regions } = grid.findRegions('a')

      expect(regions.map((region) => region.cellNumbers)).toEqual([[1, 2]])
      expect(grid.findRegions('b').regions.map((region) => region.cellNumbers)).toEqual([
        [1, 2, 3, 4],
      ])
    })

    test('findRegions() counts inner and outer sides of a ring', () => {
      const { regions } = build('aaa\na.a\naaa').findRegions('a')

      expect(regions).toEqual([expect.objectContaining({ area: 8, perimeter: 16, sides: 8 })])
    })

    test('cells() yields stored cells in row-major order with their key and point', () => {
      const grid = build('ab\ncd')
      grid.deleteItems({ x: 1, y: 0 })
      grid.deleteItems({ x: 0, y: 0 })
      grid.putItem('e', { x: 0, y: 0 })

      expect([...grid.cells()]).toEqual([
        { key: 1, point: { x: 0, y: 0 }, items: ['e'] },
        { key: 3, point: { x: 0, y: 1 }, items: ['c'] },
        { key: 4, point: { x: 1, y: 1 }, items: ['d'] },
      ])
    })

    test('replaceItems() swaps a cell contents for a single item', () => {
      const grid = build('ab')
      grid.putItem('c', { x: 0, y: 0 })

      grid.replaceItems('z', { x: 0, y: 0 })

      expect(grid.getCellItems({ x: 0, y: 0 })).toEqual(['z'])
    })

    test('replaceItems() copies an array of items into the cell at a key', () => {
      const grid = build('ab')
      const items = ['y', 'z']

      grid.replaceItems(items, 2)
      items.push('x')

      expect(grid.getCellItems({ x: 1, y: 0 })).toEqual(['y', 'z'])
    })

    test('replaceItems() creates a missing cell', () => {
      const grid = new Grid<string>()
      grid.setBounds({ max: { x: 2, y: 2 } })

      grid.replaceItems('a', 6)

      expect(grid.findPoint('a')).toEqual({ x: 2, y: 1 })
    })

    test('replaceItems() throws outside the bounds', () => {
      expect(() => build('ab').replaceItems('z', { x: 2, y: 0 })).toThrow('outside the bounds')
    })
  })
})
