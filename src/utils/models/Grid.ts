import { clearScreen } from 'ansi-escapes'
import kleur from 'kleur'
import { Bounds } from '#utils/models/Bounds.ts'
import type { Point } from '#utils/dataTypes/index.ts'
import type { IBounds } from '#utils/models/Bounds.ts'

export interface IGrid<T> {
  input: string
  splitter1: string
  splitter2: string
  typeConstructor: (value: unknown) => T
}

export interface DrawGridParams<T> {
  filter?: T[]
  replacer?: string
  onlyTopItem?: boolean
  animationTimeout?: number
}

export interface RegionInfo {
  cellNumbers: number[]
  area: number
  perimeter: number
  sides: number
}

export interface RegionResponse<T> {
  item: T
  regions: RegionInfo[]
}

export type NeighborLocation =
  | 'above'
  | 'below'
  | 'left'
  | 'right'
  | 'aboveLeft'
  | 'aboveRight'
  | 'belowLeft'
  | 'belowRight'
export type NeighborhoodMap = Map<NeighborLocation, number | undefined>

export type ShiftDirection = NeighborLocation

interface Cell<T> {
  items: T[]
  point: Point
}

const edgeDirections: NeighborLocation[] = ['above', 'right', 'below', 'left']

const corners: [NeighborLocation, NeighborLocation, NeighborLocation][] = [
  ['above', 'right', 'aboveRight'],
  ['below', 'right', 'belowRight'],
  ['below', 'left', 'belowLeft'],
  ['above', 'left', 'aboveLeft'],
]

/** Sum of the absolute differences between every pair of values */
const sumOfPairwiseDistances = (values: number[]): number => {
  let total = 0
  let precedingSum = 0

  values
    .sort((a, b) => a - b)
    .forEach((value: number, index: number) => {
      total += value * index - precedingSum
      precedingSum += value
    })

  return total
}

export class Grid<T> {
  #cells: Map<number, Cell<T>>
  #bounds: Bounds

  //#region Constructors

  constructor(args?: IGrid<T>) {
    this.#cells = new Map<number, Cell<T>>()
    this.#bounds = new Bounds()

    if (args !== undefined) {
      this.setGrid(args)
    }
  }

  /**
   * If you've instantiated the grid without input you may call this method.
   *
   * **!Warning¡** this is a destructive procedure if you already have cells in this grid
   *
   * @param {IGrid<T>} args - the input string, splitters, and typeConstructor needed to generate the grid
   */
  setGrid(args: IGrid<T>) {
    this.#cells.clear()
    this.#bounds.clear()

    const inputArray = args.input
      .split(args.splitter1)
      .map((row: string) => row.split(args.splitter2).map(args.typeConstructor))

    this.#bounds.put({
      x:
        inputArray.reduce(
          (longestRow, row) => (row.length > longestRow.length ? row : longestRow),
          [],
        ).length - 1,
      y: inputArray.length - 1,
    })

    let counter = 0
    for (let rowIndex = 0; rowIndex <= this.#bounds.getMaxY(); ++rowIndex) {
      for (let colIndex = 0; colIndex <= this.#bounds.getMaxX(); ++colIndex) {
        this.#cells.set(++counter, {
          items: [inputArray[rowIndex][colIndex]],
          point: {
            x: colIndex,
            y: rowIndex,
          },
        })
      }
    }
  }

  //#endregion

  //#region Bounds methds

  getBounds(): Bounds {
    return this.#bounds
  }

  /**
   * If you've instantiated the grid without input and only want to size the grid you may call this method.
   *
   * **!Warning¡** this is a destructive procedure if you already have cells in this grid
   *
   * @param {IBounds} newBounds - the bounds of the
   */
  setBounds(newBounds: IBounds) {
    this.#cells.clear()
    this.#bounds.clear()
    this.#bounds.put(newBounds.max)
  }

  //#endregion

  //#region Row methods

  /**
   *
   * @param {T} rowNum - the row to access (i.e.: 1 = first row)
   * @returns the column map for the requested row
   */
  getRow(rowNum: number): T[][] {
    const colCount = this.getColumnCount()
    const row: T[][] = Array<T[]>(colCount)

    if (rowNum > 0 && rowNum <= this.getRowCount()) {
      for (let colIndex = 0; colIndex < colCount; ++colIndex) {
        const cell = this.#cells.get((rowNum - 1) * colCount + colIndex + 1)
        if (cell !== undefined) {
          row[colIndex] = cell.items
        }
      }
    }

    return row
  }

  /**
   *
   * @returns the number of grid rows
   */
  getRowCount(): number {
    return this.#bounds.getMaxY() + 1
  }

  /**
   * enlarges the grid by one row and will add items if desired
   * @throws {Error} if items.length > grid.bounds.max.x
   */
  addRow(items?: T[]) {
    if (items !== undefined && items.length > this.#bounds.getMaxX() + 1) {
      throw new Error(
        kleur.red('The number of items supplied to the grid exceeds the number of columns'),
      )
    }

    this.#bounds.put({
      x: this.#bounds.getMaxX(),
      y: this.#bounds.getMaxY() + 1,
    })

    const rowIndex = this.#bounds.getMaxY()
    items?.forEach((item: T, colIndex: number) => {
      const point = { x: colIndex, y: rowIndex }
      this.#cells.set(rowIndex * this.getColumnCount() + colIndex + 1, { items: [item], point })
    })
  }

  //#endregion

  //#region Column methods

  /**
   *
   * @param colNum - the column to access (i.e.: 1 = first column)
   * @returns an array of sliced column values
   */
  getColumn(colNum: number): T[][] {
    const col: T[][] = []

    const colCount = this.getColumnCount()
    if (colNum > 0 && colNum <= colCount) {
      for (let rowIndex = 0; rowIndex < this.getRowCount(); ++rowIndex) {
        const cell = this.#cells.get(rowIndex * colCount + colNum)
        if (cell !== undefined) {
          col.push(cell.items)
        }
      }
    }

    return col
  }

  /**
   *
   * @returns the number of grid columns
   */
  getColumnCount(): number {
    return this.#bounds.getMaxX() + 1
  }

  // TODO: add this logic
  /**
   * adds a column to the grid
   */
  addColumn() {
    // const
  }

  //#endregion

  //#region Cell methods

  /** @returns the cell key for an in-bounds point, whether or not a cell is stored there */
  #keyOf({ x, y }: Point): number | undefined {
    return this.#bounds.isInside({ x, y }) ? y * this.getColumnCount() + x + 1 : undefined
  }

  #pointOf(cellKey: number): Point {
    const index = cellKey - 1
    return { x: index % this.getColumnCount(), y: Math.floor(index / this.getColumnCount()) }
  }

  #getCell(point: Point): Cell<T> | undefined {
    const cellKey = this.#keyOf(point)
    return cellKey === undefined ? undefined : this.#cells.get(cellKey)
  }

  getCellKey(point: Point): number | undefined {
    const cellKey = this.#keyOf(point)
    return cellKey !== undefined && this.#cells.has(cellKey) ? cellKey : undefined
  }

  /**
   *
   * @param {Point} point - the coordinates to retrieve
   * @returns {T[]} the items array, if it exists, otherwise `undefined`
   */
  getCellItems(point: Point): T[] | undefined {
    return this.#getCell(point)?.items
  }

  /** @returns a copy of the cell's items, empty if there is no such cell */
  getCellItemsByKey(cellKey: number): T[] {
    return this.#cells.get(cellKey)?.items.slice() ?? []
  }

  /**
   * Yields stored cells in row-major order.
   */
  *cells(): Generator<{ key: number; point: Point; items: T[] }> {
    for (let row = 0; row < this.getRowCount(); ++row) {
      for (let col = 0; col < this.getColumnCount(); ++col) {
        const point = { x: col, y: row }
        const key = this.getCellKey(point)
        const cell = key === undefined ? undefined : this.#cells.get(key)
        if (key !== undefined && cell !== undefined) {
          yield { key, point, items: cell.items }
        }
      }
    }
  }

  /**
   * a useful method for when you need to do things with
   *
   * @returns an array of all grid items
   */
  getAllItems(): T[] {
    const definedCells: T[][] = []

    for (const cell of this.#cells.values()) {
      if (cell.items.length > 0) {
        definedCells.push(cell.items)
      }
    }

    return definedCells.flatMap((items: T[]) => items)
  }

  /**
   * a useful method for when you need to do things with
   *
   * @returns a set of unique grid items
   */
  getUniqueItems(): Set<T> {
    return new Set<T>(this.getAllItems())
  }

  /**
   * Puts an item on the grid.
   *
   * @param {T} item
   * @param {Point} location = the desired coordinates
   * @throws {Error} if the new item would be placed out of bounds
   */
  putItem(item: T, location: Point | number) {
    const existingItems =
      typeof location === 'number'
        ? this.#cells.get(location)?.items
        : this.#getCell(location)?.items

    this.replaceItems([item, ...(existingItems ?? [])], location)
  }

  /**
   * Sets the cell's contents, discarding any items already there.
   *
   * @param {T | T[]} items - an array is treated as the list of items, not as a single item
   * @param {Point | number} location - the desired coordinates or cell key
   * @throws {Error} if a point is out of bounds
   */
  replaceItems(items: T | T[], location: Point | number) {
    let cellNum: number

    if (typeof location === 'number') {
      cellNum = location
    } else {
      if (!this.#bounds.isInside(location)) {
        throw new Error(
          kleur.red(
            `The requested point, ${JSON.stringify(location)}, is outside the bounds of the grid, ${JSON.stringify(this.#bounds.getMax())}.`,
          ),
        )
      }

      cellNum = this.getColumnCount() * location.y + location.x + 1
    }

    this.#cells.set(cellNum, {
      items: Array.isArray(items) ? [...items] : [items],
      point:
        typeof location === 'number'
          ? (this.#cells.get(cellNum)?.point ?? this.#pointOf(cellNum))
          : location,
    })
  }

  /**
   *
   */
  deleteItem(item: T, location: Point | number) {
    const cell = typeof location === 'number' ? this.#cells.get(location) : this.#getCell(location)

    if (cell !== undefined) {
      const itemIndex = cell.items.indexOf(item)
      if (itemIndex !== -1) {
        cell.items.splice(itemIndex, 1)
      }
    }
  }

  /**
   *
   */
  deleteItems(point: Point) {
    const cellKey = this.#keyOf(point)
    if (cellKey !== undefined) {
      this.#cells.delete(cellKey)
    }
  }

  //#endregion

  //#region Find methods

  /**
   * a private method shared by other `find…()` methods
   *
   * @param {T} item  - an item potentially in the grid
   * @returns {[number, Cell<T>][]} an array of grid cell key/value pairs
   */
  #findCells(item: T): [number, Cell<T>][] {
    return [...this.#cells.entries()].filter((entry: [number, Cell<T>]) =>
      entry[1].items.includes(item),
    )
  }

  /**
   * a method used to get the keys for adjacent cells in the grid
   *
   * @param {number} cellKey
   * @returns {NeighborhoodMap} a map of <NeighborLocation, neighbor cell key>
   */
  mapTheNeighborhood(cellKey: number, withDiagonals = false): NeighborhoodMap {
    const colCount = this.#bounds.getMaxX() + 1

    const neighborhoodMap: NeighborhoodMap = new Map<NeighborLocation, number>()

    const aboveKey = cellKey - colCount
    const belowKey = cellKey + colCount
    const leftKey = cellKey - 1
    const rightKey = cellKey + 1

    if (aboveKey > 0) {
      neighborhoodMap.set('above', aboveKey)

      if (withDiagonals) {
        const aboveLeftKey = aboveKey - 1
        const aboveRightKey = aboveKey + 1

        if (!Number.isInteger((aboveKey - 1) / colCount)) {
          neighborhoodMap.set('aboveLeft', aboveLeftKey)
        }
        if (!Number.isInteger(aboveKey / colCount)) {
          neighborhoodMap.set('aboveRight', aboveRightKey)
        }
      }
    }
    if (belowKey <= colCount * this.getRowCount()) {
      neighborhoodMap.set('below', belowKey)

      if (withDiagonals) {
        const belowLeftKey = belowKey - 1
        const belowRightKey = belowKey + 1

        if (!Number.isInteger(belowLeftKey / colCount)) {
          neighborhoodMap.set('belowLeft', belowLeftKey)
        }
        if (!Number.isInteger(belowKey / colCount)) {
          neighborhoodMap.set('belowRight', belowRightKey)
        }
      }
    }
    if (!Number.isInteger(leftKey / colCount)) {
      neighborhoodMap.set('left', leftKey)
    }
    if (!Number.isInteger(cellKey / colCount)) {
      neighborhoodMap.set('right', rightKey)
    }

    return neighborhoodMap
  }

  /**
   * Claims every cell in `unclaimed` that is connected to `startKey`, removing each from `unclaimed`
   */
  #claimRegion(startKey: number, unclaimed: Set<number>, withDiagonals: boolean): Set<number> {
    const region = new Set<number>([startKey])
    unclaimed.delete(startKey)

    // a Set iterator also visits members added during iteration
    for (const cellKey of region) {
      for (const neighborKey of this.mapTheNeighborhood(cellKey, withDiagonals).values()) {
        if (neighborKey !== undefined && unclaimed.delete(neighborKey)) {
          region.add(neighborKey)
        }
      }
    }

    return region
  }

  /**
   * A polygon has as many sides as corners, so sides are counted by finding each cell's
   * convex (both adjacent edges exposed) and concave (only the diagonal missing) corners.
   *
   * @param {Set<number>} region - a set of all item cells in the region
   * @returns {RegionInfo} a RegionInfo object with area, perimeter, and side count
   */
  #calculateRegionInfo(region: Set<number>): RegionInfo {
    let perimeter = 0
    let sides = 0

    for (const cellKey of region) {
      const neighborhood = this.mapTheNeighborhood(cellKey, true)
      const inRegion = (location: NeighborLocation): boolean => {
        const neighborKey = neighborhood.get(location)
        return neighborKey !== undefined && region.has(neighborKey)
      }

      perimeter += edgeDirections.filter((direction) => !inRegion(direction)).length

      for (const [first, second, diagonal] of corners) {
        const hasFirst = inRegion(first)
        const hasSecond = inRegion(second)

        if ((!hasFirst && !hasSecond) || (hasFirst && hasSecond && !inRegion(diagonal))) {
          ++sides
        }
      }
    }

    return {
      cellNumbers: [...region].sort((a, b) => a - b),
      area: region.size,
      perimeter,
      sides,
    }
  }

  /**
   * @param {T} item - an item potentially in the grid
   * @returns {RegionResponse<T>} the item along with a RegionInfo object
   */
  findRegions(item: T, withDiagonals = false): RegionResponse<T> {
    const unclaimed = new Set<number>(this.findCellNumbers(item))
    const regions: RegionInfo[] = []

    for (const cellKey of unclaimed) {
      regions.push(this.#calculateRegionInfo(this.#claimRegion(cellKey, unclaimed, withDiagonals)))
    }

    return {
      item,
      regions,
    }
  }

  /**
   * @param {T} item - an item potentially in the grid
   * @returns the coordinates of the all matching grid items
   */
  findPoints(item: T): Point[] {
    return this.#findCells(item).map((entry: [number, Cell<T>]) => entry[1].point)
  }

  /**
   * @param {T} item - an item potentially in the grid
   * @returns the coordinates of the first matching grid item
   */
  findPoint(item: T): Point | undefined {
    for (const cell of this.#cells.values()) {
      if (cell.items.includes(item)) return cell.point
    }

    return undefined
  }

  /**
   * @param {T} item - an item potentially in the grid
   * @returns the coordinates of the all matching grid items
   */
  findCellNumbers(item: T): number[] {
    return this.#findCells(item).map((entry: [number, Cell<T>]) => entry[0])
  }

  /**
   * @param {T} item - an item potentially in the grid
   * @returns the cell number of the first matching grid item
   */
  findCellNumber(item: T): number | undefined {
    for (const [cellKey, cell] of this.#cells) {
      if (cell.items.includes(item)) return cellKey
    }

    return undefined
  }

  //#endregion

  //#region Utility methods

  /**
   * A utility method to easily visualize a whole grid during development.
   *
   * Pass in the `args` object to only show items you want to see.
   *
   * @param {DrawGridParams} args - used to manipulate the output drawing
   * @returns {string} if you would like to manipulate the string for some reason
   */
  drawGrid(args?: DrawGridParams<T>): string {
    const numRows = this.getRowCount()

    let outputString = '\n'
    for (let rowNum = 1; rowNum <= numRows; ++rowNum) {
      let row = this.getRow(rowNum)

      if (args?.filter !== undefined) {
        row = row.map((items: T[]) => {
          let itemFound = false
          for (const item of items) {
            itemFound = args.filter !== undefined && args.filter.includes(item)
            if (itemFound) {
              break
            }
          }
          return itemFound ? items : []
        })
      }

      let newRow: string[] = []
      if (args?.replacer !== undefined) {
        if (args.replacer === '\\d') {
          newRow = row.map((items: T[]) => (items.length > 0 ? items.length.toFixed() : '.'))
        } else {
          newRow = row.map((items: T[]) =>
            items.length > 0 && args.replacer !== undefined ? args.replacer : '.',
          )
        }
      } else {
        if (args?.onlyTopItem) {
          newRow = row.map((items: T[]) => (items.length > 0 ? items[0] + '' : '.'))
        } else {
          newRow = row.map((items: T[]) =>
            items.length > 1 ? `[${items.join(',')}]` : items.length === 1 ? items[0] + '' : '.',
          )
        }
      }

      let rowString = ''
      for (let index = 0; index <= this.#bounds.getMaxX(); ++index) {
        rowString = `${rowString}${newRow[index] ?? '.'}`
      }

      outputString += `${rowString}\n`
    }

    process.stdout.write(clearScreen + kleur.cyan(outputString))

    if (args?.animationTimeout !== undefined) {
      const start = Date.now()
      let now = start
      while (now - start < args.animationTimeout) {
        now = Date.now()
      }
    }

    return outputString
  }

  /**
   * I've decided to use the Manhattan distance here. God, I love learning math during AoC!
   *
   * @param distance the comparator, below which we consider items sufficiently clustered
   * @returns
   */
  clusteredWithinDistance(distance: number): boolean {
    const points = [...this.#cells.values()].map((cell: Cell<T>) => cell.point)
    const totalDistance =
      sumOfPairwiseDistances(points.map((point) => point.x)) +
      sumOfPairwiseDistances(points.map((point) => point.y))
    const comparisons = (points.length * (points.length - 1)) / 2

    return totalDistance / comparisons <= distance
  }

  //#endregion
}
