import { getInput } from '#utils/files/index.ts'
import { Grid } from '#utils/models/Grid.ts'
import { printAnswers } from '#utils/printing/index.ts'
import type { RunParams, Solution } from '#utils/dataTypes/index.ts'
import type { RegionInfo, RegionResponse } from '#utils/models/Grid.ts'

const getPlotMap = (grid: Grid<string>, testValue?: string): RegionResponse<string>[] => {
  const plotMap: RegionResponse<string>[] = []

  const uniquePlants = grid.getUniqueItems()
  for (const plant of uniquePlants) {
    if (testValue === undefined || (testValue !== undefined && plant === testValue)) {
      plotMap.push(grid.findRegions(plant))
    }
  }

  return plotMap
}

export const run = async (params: RunParams) => {
  const solution: Solution = {
    part1: params.isTest ? 1930 : 1461752,
    part2: params.isTest ? 1206 : 904114,
  }

  const input = await getInput(params)
  const grid = new Grid<string>({
    input,
    splitter1: '\n',
    splitter2: '',
    typeConstructor: String,
  })

  const plotMap = getPlotMap(grid)
  const regions = plotMap.flatMap((data: RegionResponse<string>) => data.regions)

  printAnswers({
    params,
    answer1: regions
      .map((info: RegionInfo) => info.area * info.perimeter)
      .reduce((total: number, current: number) => (total += current), 0),
    answer2: regions
      .map((info: RegionInfo) => info.area * info.sides)
      .reduce((total: number, current: number) => (total += current), 0),
    solution,
  })
}
