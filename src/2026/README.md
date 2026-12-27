# 2026 Thoughts and Solutions

## Opening Thoughts

## Solutions

### [Day 1: Dusty Shed](https://adventofcode.com/2026/day/1)

This was a nice, soft re-entry to AoC. A simple array manipulation problem that involved sorting and
filtering based on frequency.

#### $\textsf{\color{red}{Part 1:}}$

I built everything inside of `part1()` for this problem, including the sorting and filtering logic.

#### $\textsf{\color{green}{Part 2:}}$

Then when I saw we were going to replicate, but just pick the other end of the array, all shared logic
went up into `parseInput()`.

### [Day 2: Fulminating Farmland](https://adventofcode.com/2026/day/2)

I had a really fun time with this one today. Not because I did it the quickest, but because I wanted
to figure out the most efficient way to do it on the first go.

And I had to do a little finagling to capture all of the test programs to make sure my solution was
correct for each one.

#### $\textsf{\color{red}{Part 1:}}$

This was fairly straightforward. If `b > a` then just walk the `b - a` distance. Otherwise, wrap
around the circular path and walk `(numWaypointStops - a) + b` distance.

#### $\textsf{\color{green}{Part 2:}}$

For part 2, the challenge was to maximize the distance between consecutive points. I first extracted
the unique points in the natural circular order (roygbv), then iteratively placed the furthest point
from the last placed point until all points were placed. Finally, I reconstructed the program by
repeating each unique point according to its original count and used the part 1 logic to calculate
the total distance.

### [Day 3: Foggy Forest](https://adventofcode.com/2026/day/3)

It seems my approach for this year is to work on breaking the problems down as mathematically as
possible. In previous years I've gone brute force on the first go and then refine later.

I think AI development has made me want to get back to actually solving problems on my own, without
robot help, to find the fun in the work again.

#### $\textsf{\color{red}{Part 1:}}$

This one came together pretty quickly. I figured i could do each row concurrently since I was pinning
the top left corner of each potential square. For this part I looped
`sideLength = 1; sideLength <= maxSideLength && sideLength + colIndex < forestWidth; ++sideLength`
and then created the corners with basic maths, e.g.

```js
const cornerPoints = [
  [rowIndex, colIndex],
  [rowIndex, colIndex+sideLength],
  [rowIndex+sideLength, colIndex+sideLength]
  [rowIndex+sideLength,colIndex]
]
```

and then accessed the forest with optional access, `cornerPoints[1]?.[0]`, in a set to make sure that
every corner was a `TREE`.

#### $\textsf{\color{green}{Part 2:}}$

This is where the complication happened. I didn't want to re-write the algorithm and I knew that there
had to be a way to extend my current logic to handle the rotations.

I did get a little help from Claude here, but only in a conversation about the math, it didn't write
any code.

Vectors.

Because we're looking for squares I realized if I calculated the vector to the second (formerly top
right) corner I could remove the for-loop and promisify the corner calculations.

So I first refactored out `parseSquare()` and created the points by vector rather than the hard code
as shown above. I also removed the optional access and filtered out-of-bounds squares with a
`corners.some()`.

Then, back in `parseRow()` I had to create an array of vectors to point 2. Creating a array of
same-row vectors was an easy `Array.from({length: maxSizeLength})`. I could then `Promise.all()` over
all items in the vector array.

Once that was done, without adding any rotation, I re-ran part 1. When it passed successfully I knew
I was on the right track. All I had to then do was flood the vector array with all possible point 2
vectors from the current cell.

Now, we don't need to go all the way to the bottom of the forest. We just need to make sure point 3
row is less than the last row of the forest (a right triangle of p1,p2,p3).

With the additional, possible p2 vectors, we can then just use the same `parseSquare()` logic as in
part 1.

Done!

### [Day 4: Perilous Pier](https://adventofcode.com/2026/day/4)

Today really held me back. A confluence of work stealing my inspiration and maybe just not being smart?
I fully own looking up help for today.

#### $\textsf{\color{red}{Part 1:}}$

My initial tack was to find and handle particular cases of `INELLIGIBLE_MARK` as laid out in the day
description. This could knock out a good portion of the lines, but it still left me with a fair amount
of variablility.

I walked away for a few days. Work and feelings of failure.

After reading a friend's write up of his logic (I did _glance_ at the code) I saw the key and
implemented it.

Finally done. It shouldn't have been so hard.

#### $\textsf{\color{green}{Part 2:}}$

After the embarassment of part 1, part 2 fell into place in moments. Just flatten the input and do
it again.

### [Day 5: Rhythmic Factory](https://adventofcode.com/2026/day/5)

Today was fun. I got to implement a couple new algorithms, `statesAfter()` and `reachable()`.

#### $\textsf{\color{red}{Part 1:}}$

Gotta start by creating the array of mutating functions. That's not too hard, just pay attention to
parsing the narrative into math operations.

Initially I thought of using my `makePermutations()`, but realized (after not getting the right answer)
that that algorithm didn't do multiples of an item and so I was missing presses. So I added
`statesAfter()` to try every button every time. Bingo.

#### $\textsf{\color{green}{Part 2:}}$

Part 2 required not caring about the number of presses, but just keeping the result under 5 digits.
So instead of using a step count as the validator, we use a comparator function. QED.

