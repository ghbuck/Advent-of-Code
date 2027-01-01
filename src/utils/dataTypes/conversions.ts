import { pointsToDirections, tokenDirections } from '#utils/dataTypes/index.ts'
import type { CardinalDirection, Point } from '#utils/dataTypes/index.ts'

export const directionToToken = (direction: Point | undefined): string => {
  let token = ''

  if (direction !== undefined) {
    const cardinal = pointsToDirections.get(`${direction.x},${direction.y}`)
    if (cardinal !== undefined) {
      token = tokenDirections.get(cardinal) ?? ''
    }
  }

  return token
}

export const getCardinalDirection = (direction: Point | undefined): CardinalDirection => {
  return (
    (direction !== undefined
      ? pointsToDirections.get(`${direction.x},${direction.y}`)
      : undefined) ?? 'north'
  )
}
