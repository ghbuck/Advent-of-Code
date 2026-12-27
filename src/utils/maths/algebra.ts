/** `includeShorter` adds every length from 1 to `k - 1` */
export const makePermutations = <T>(arr: T[], k = arr.length, includeShorter = false): T[][] => {
  const result: T[][] = []
  const used = arr.map(() => false)
  const current: T[] = []

  function backtrack(): void {
    for (let i = 0; i < arr.length && current.length < k; i++) {
      if (used[i]) continue
      used[i] = true
      current.push(arr[i])
      if (includeShorter || current.length === k) result.push([...current])
      backtrack()
      current.pop()
      used[i] = false
    }
  }

  backtrack()
  return result
}

export const makeCombinations = <T>(arr: T[], k: number): T[][] => {
  const result: T[][] = []

  function backtrack(start: number, current: T[]): void {
    if (current.length === k) {
      result.push([...current]) // Add the current combination
      return
    }

    for (let i = start; i < arr.length; i++) {
      current.push(arr[i]) // Include this element
      backtrack(i + 1, current) // Recurse with the next elements
      current.pop() // Exclude the element and backtrack
    }
  }

  backtrack(0, [])
  return result
}
