import { copyFileSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { cursorPrevLine, eraseLine } from 'ansi-escapes'
import kleur from 'kleur'
import { downloadExample, downloadInput } from '#utils/files/download.ts'
import type { RunParams } from '#utils/dataTypes/index.ts'

const sessionIdPath = resolve('.', 'input', 'sessionId.txt')
const lastRequestTimestampPath = resolve('.', 'input', 'lastRequestTimestamp.txt')

export const getSessionId = (): string => {
  return readFileSync(sessionIdPath).toString()
}

export const setSessionId = (sessionId: string) => {
  mkdirSync(dirname(sessionIdPath), { recursive: true })
  writeFileSync(sessionIdPath, sessionId)
}

export const getLastRequestTimestamp = (): number => {
  try {
    return Number(readFileSync(lastRequestTimestampPath).toString())
  } catch {
    return NaN
  }
}

export const setLastRequestTimestamp = (timestamp: number) => {
  writeFileSync(lastRequestTimestampPath, `${timestamp}`)
}

/**
 * Leaving the logic for non-traditional last day numbers commented out for now.
 * Unless things change in the future, all new years from 2025 onward will have 12 days.
 */
export const getLastDayNum = (year: number): number => {
  // const lastDayInfoFile = readFileSync(resolve('.', 'nonTraditionalLastDayNums.csv')).toString()
  // const lines = lastDayInfoFile.trim().split('\n').slice(1) // Skip header

  // for (const line of lines) {
  //   const [fileYear, lastDayNum] = line.split(',')
  //   if (Number(fileYear) === year) {
  //     return Number(lastDayNum)
  //   }
  // }

  return year >= 2025 ? 12 : 25
}

export const createNewDay = async (params: RunParams) => {
  const inputFolder = resolve('.', 'input', `${params.year}`)

  const yearFolder = resolve('.', 'src', `${params.year}`)
  const dayFolder = resolve('.', 'src', `${params.year}`, `${params.day}`)

  const sourceFilePath = resolve('.', 'src', 'utils', 'template', 'index.ts')
  const newFilePath = resolve(dayFolder, 'index.ts')
  const inputFiles = [
    resolve(inputFolder, `${params.day}_example.txt`),
    resolve(inputFolder, `${params.day}.txt`),
  ]

  for (const folder of [inputFolder, yearFolder, dayFolder]) {
    if (!existsSync(folder)) {
      console.log(kleur.cyan(`Creating ${folder}`))
      mkdirSync(folder)
    }
  }

  if (!existsSync(`${dayFolder}/index.ts`)) {
    console.log(kleur.cyan(`Creating ${newFilePath}`))
    copyFileSync(sourceFilePath, newFilePath)
  }

  const doFileDownload =
    params.year < new Date().getFullYear() ||
    (params.year === params.defaultYear && params.day <= params.defaultDay)

  if (doFileDownload) {
    for (const filePath of inputFiles) {
      if (!existsSync(filePath)) {
        let input

        if (filePath.endsWith('_example.txt')) {
          console.log(kleur.cyan(`Creating the example input file`))
          input = await downloadExample(params)

          // Clear the line if no example input is available
          if (input === undefined || input === '') {
            process.stdout.write(eraseLine + cursorPrevLine)
          }
        } else {
          console.log(kleur.cyan(`Creating the main input file`))
          input = await downloadInput(params)
        }

        if (input !== undefined && input !== '') {
          writeFileSync(filePath, input)
        }
      }
    }
  } else {
    console.log(
      kleur.yellow(
        `Skipping input file download as the requested day has not yet opened.\nRerun after 00:00 Eastern, December ${params.day} to download the input files.`,
      ),
    )
  }

  console.log(kleur.green(`\n${params.year}, day ${params.day} is set up and ready to go!\n`))
}

export const getInput = async (params: RunParams): Promise<string> => {
  let testFilename = params.isTest ? '_example' : ''
  if (testFilename !== '' && params.testPart !== 0) {
    testFilename += `_${params.testPart}`
  }

  const filename = `${params.day}${testFilename}.txt`
  const path = resolve('.', 'input', `${params.year}`, filename)

  let input = ''

  try {
    input = readFileSync(path).toString().trim()
  } catch {
    if (params.isTest) {
      input = await downloadExample(params)
    } else {
      input = await downloadInput(params)
    }

    if (input !== '') {
      writeFileSync(path, input)
    }
  }

  if (input === '') {
    console.log(
      kleur.red(
        `Unable to download or read from cache the input for ${params.year} day ${params.day}`,
      ),
    )
    process.exit(1)
  }

  return input
}
