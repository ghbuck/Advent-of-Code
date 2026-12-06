# 2026 Thoughts and Solutions

## Opening Thoughts

## Solutions

### [Day 1: Dusty Shed](https://adventofcode.com/2026/day/1)

This was a nice, soft re-entry to AoC. A simple array manipulation problem that involved sorting and filtering based on frequency.

#### $\textsf{\color{red}{Part 1:}}$

I built everything inside of `part1()` for this problem, including the sorting and filtering logic.

#### $\textsf{\color{green}{Part 2:}}$

Then when I saw we were going to replicate, but just pick the other end of the array, all shared logic went up into `parseInput()`.

### [Day 2: Fulminating Farmland](https://adventofcode.com/2026/day/2)

I had a really fun time with this one today. Not because I did it the quickest, but because I wanted to figure out the most efficient way to do it on the first go.

And I had to do a little finagling to capture all of the test programs to make sure my solution was correct for each one.

#### $\textsf{\color{red}{Part 1:}}$

This was fairly straightforward. If `b > a` then just walk the `b - a` distance. Otherwise, wrap around the circular path and walk `(numWaypointStops - a) + b` distance.

#### $\textsf{\color{green}{Part 2:}}$

For part 2, the challenge was to maximize the distance between consecutive points. I first extracted the unique points in the natural circular order (roygbv), then iteratively placed the furthest point from the last placed point until all points were placed. Finally, I reconstructed the program by repeating each unique point according to its original count and used the part 1 logic to calculate the total distance.

