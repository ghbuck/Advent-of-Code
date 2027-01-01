import kleur from 'kleur'
import { getLastDayNum } from '#utils/files/readWrite.ts'
import type { Answer, AnswerParams } from '#utils/dataTypes/index.ts'

const checkAnswer = (answer: Answer, solution: Answer): string => {
  return answer === undefined
    ? kleur.yellow('unrun')
    : answer === solution
      ? kleur.green('correct')
      : solution === undefined
        ? kleur.yellow('unsolved')
        : kleur.red('incorrect')
}

export const printAnswers = ({
  params: { year, day, part },
  answer1,
  answer2,
  solution,
}: AnswerParams) => {
  const isLastDay = day === getLastDayNum(year)

  const doPart1 = part === 'all' || part === 1
  const doPart2 = (part === 'all' && !isLastDay) || part === 2

  if (doPart1) {
    console.log(
      kleur.blue(
        `Year ${year}, Day ${day}${!isLastDay ? ', Part 1' : ''}: ${answer1 ?? ''} (${checkAnswer(answer1, solution.part1)}) ${!doPart2 ? '\n' : ''}`,
      ),
    )
  }

  if (doPart2) {
    console.log(
      kleur.blue(
        `Year ${year}, Day ${day}, Part 2: ${answer2 ?? ''} (${checkAnswer(answer2, solution.part2)})\n`,
      ),
    )
  }
}

const longRunTime = 5000
const veryLongRunTime = 10000
const whatTheHellAreYouDoingRunTime = 15000

export const printRunTime = (start: number, end: number) => {
  const totalTime = end - start

  let timeString: string
  if (totalTime < 1000) {
    timeString = kleur.green(`${totalTime.toFixed(3)} ms`)
  } else {
    let colorFunction: (string: string) => string

    switch (true) {
      case totalTime < longRunTime:
        colorFunction = kleur.green
        break
      case totalTime < veryLongRunTime:
        colorFunction = kleur.yellow
        break
      case totalTime < whatTheHellAreYouDoingRunTime:
        colorFunction = kleur.red
        break
      default:
        colorFunction = kleur.bgRed
    }

    timeString = colorFunction(`${Math.round(totalTime / 1000).toFixed(3)} s`)
  }

  console.log(`Run time: ${timeString}\n`)
}
