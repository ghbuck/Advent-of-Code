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
  [rowIndex, colIndex + sideLength],
  [rowIndex + sideLength, colIndex + sideLength][(rowIndex + sideLength, colIndex)],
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

### [Day 6: Obscured Airfield](https://adventofcode.com/2026/day/6)

I'm pretty proud of this one. It came together pretty quickly and I think really efficiently.

#### $\textsf{\color{red}{Part 1:}}$

The algorithm I used for part 1 was to parse the input into a map of nodes and their connections and
then instead of trying to layout the entire grid, I traversed one edge to the midpoint (plus one)
and then from the mid-edge, walk to the middle of the grid using the same plus one logic.

What the plus one allowed me to do is create a tunnel of unseen nodes from the mid-edge to midpoint.
Because we don't have any direction information given and I didn't want to spend the cycles finding it
this was the fastest way I could think of.

#### $\textsf{\color{green}{Part 2:}}$

Whelp, we do need to layout the entire graph…

I decided the fastest way to do it would be to lay out the grid arbitrarily and then figure out what
transforms I needed to apply to get the answer.

The quickest way to do this, since we don't have any direction information is to use corner/edge state
for the first and last rows and then in the middle, to reference the next column of the previous row
to see which unseen neighbor of the current node is also a neighbor of the upper right node.

During this process I capture the laid out coordinates of the three anchor nodes and the target node
for the answer.

Then I can use…

Vectors (hanks day 3…)

to compare the orientation of the grid I laid out and that of the puzzle input.

There was a little part of me that hoped I had laid it out correctly on the first go, but why would
it be that easy? So, we create a list of possible transforms (rotations and then reflections of those
rotations) and then try each one on the found coordinates, creating vectors of the transformed
coordinates, and seeing if they match the expected vectors. When they do we then apply that transform
to all four coordinates (anchors and target).

We now have oriented the target without processing the whole grid, but (from the example) we might
need to offset the found coordinates to place the found coordinates at the same location as the
puzzle input.

This is pretty simple, and we don't need to do all four coordinates. We just find the offset between
point 1 in both lists and then apply that offset to the target. Done.

### [Day 7: Lava Flows](https://adventofcode.com/2026/day/7)

This one looked like a simple "follow the directions" problem. It was not.

#### $\textsf{\color{red}{Part 1:}}$

I parsed each line into a node with its own `getLocation()` function. A node defined with `at` just
returns its coordinates, while `from` and `between` ask their relatives for their locations first and
then do the math, caching the result on the way back up.

So all I had to do was ask `SHOVEL` where it was and let it walk the chain. Some nodes were defined
twice, so I had the second definition fall back to the first. Done.

#### $\textsf{\color{green}{Part 2:}}$

You tricky bastard… missing nodes and duplicated nodes…

Asking `X` where it is goes straight into a loop. It needs a node that is never defined, which can only
be found from a node that needs that missing one.

My first thought was to leapfrog the missing node. If two vectors point from the same unknown location,
you can subtract them and get from one known point to the other. That works, but only if I hardcode the
exact nodes involved, which felt like cheating.

So then I made every relationship work in both directions and looped until nothing changed. That left
me with 375 unlocated nodes. Splitting `x` and `y` apart didn't save me either. The problem is that
many of these nodes depend on each other, so there is never a single line with only one unknown.

The answer is to solve them all together. This is a system of linear equations and we need Gaussian
elimination.

I did get some help from Claude again, talking through the math and reviewing my code, but it didn't
write any of it. I could have done the substitution on paper without thinking about it, but getting
that into code took me a while.

Every line becomes an equation of the form `0 = terms + value`, where the node being defined gets a
coefficient of `-1`. For example, `M is between A and B` becomes `{ M: -1, A: 0.5, B: 0.5 }`. And
watch out for `between VC and VC`, where the two halves need to add up to `1`.

Then, one pass through the equations:

1. Substitute in any node I've already stored.
2. If there are no terms left, the equation told me nothing new, so skip it.
3. Pick a remaining term as the pivot and solve for it.
4. Store it, and then substitute it back into everything else I've stored.

A stored node starts as a formula in terms of other nodes, and as more equations come in the terms
disappear. When there are none left, the `value` is the coordinate. The duplicated and missing nodes,
which were the whole problem before, need no special handling at all. They're just more equations.

### [Day 8: Word Pass](https://adventofcode.com/2026/day/8)

Ah yes, another day where part 1 was simple and I got it in a matter of minutes, and part 2
consisted of learning new things about math…

#### $\textsf{\color{red}{Part 1:}}$

Yeah, just a simple for-loop, string slice, reverse, append. Easy-peasy…

#### $\textsf{\color{green}{Part 2:}}$

Triangular numbers?

I had never heard of such a thing. Yet, while trying to figure out an algorithm to solve part 2
(add 100000000000000? yeah, no brute forcing that. It would make us iterate >14m times) I
happened to close out a tab and saw a friend's write up (I like seeing how others solve things
after I get them) with a pyramid shape.

I'm not too proud to say, that got me searching up "pyramid algorithm", "triangle problems".
And then I see "triangular numbers". Oof… My last math class was a long time ago. AoC always
reminds me that I work in data and enterprise technology, not hard maths.

So, I learn just enough of the equations to figure it out. Solves both parts in under 1ms. Nice!

### [Day 9: Peaceful Parlor](https://adventofcode.com/2026/day/9)

It's always a good AoC day when I get to reuse code. And even make our `Grid` class better.

That being said, depending on the time of day I come to a problem, backtracking makes my brain hurt.

#### $\textsf{\color{red}{Part 1:}}$

This part held most of the set up: the grid, the neighbor matching logic, the time calculation.
It wasn't too hard, but I was tired when I started and stared at the screen doing not much for quite
a while…

#### $\textsf{\color{green}{Part 2:}}$

TIL about [Hamiltonian Paths](https://en.wikipedia.org/wiki/Hamiltonian_path). At first it seemed like
I might be able to leverage my [8/2025 solution](../2025/README.md#day-8-playground), but its single
circuit logic was different enough (more than two connections per node) that it didn't work. However,
the connectivity check was useful, so over it came.

So, I refactored `repairTraces()` to work off a queue pop/push system. This allowed for me to use a
recursive `repairSingleLoop()` to try and build the single, connected trace. The important thing here
was to make sure that if we found ourselves built into a bad path that we reset the changed nodes back
to `DAMAGED` before backing out and trying again.
