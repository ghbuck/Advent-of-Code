/**
 *
 * @param str The string to check for a repeating pattern
 * @param numRepeats The number of times the pattern should repeat
 * @returns True if the string is composed of the repeating pattern, false otherwise
 */
export const isSimpleRepeatingPattern = (str: string, numRepeats: number): boolean => {
  const partialLength = Math.floor(str.length / numRepeats)

  return str.slice(0, partialLength).repeat(numRepeats) === str
}

/**
 *
 * @param str The string to check for any repeating pattern
 * @returns True if the string contains a repeating pattern, false otherwise
 */
export const isRepeatingPattern = (str: string): boolean => {
  return isRepeatingPattern_withNumRepeats(str)[0]
}

/**
 *
 * @param str The string to check for any repeating pattern
 * @returns A tuple where the first element is true if the string contains
 *          a repeating pattern, false otherwise, and the second element is
 *          the number of repeats if a pattern is found, 0 otherwise
 */
export const isRepeatingPattern_withNumRepeats = (str: string): [boolean, number] => {
  const length = str.length
  const halfLength = Math.floor(length / 2)

  // Iterate from halfLength down to 1 to find any repeating pattern
  for (let sliceLength = halfLength; sliceLength >= 1; sliceLength--) {
    const numRepeats = length / sliceLength

    // Only consider if the string can be evenly divided
    if (numRepeats % 1 === 0 && isSimpleRepeatingPattern(str, numRepeats)) {
      return [true, numRepeats]
    }
  }

  return [false, 0]
}
