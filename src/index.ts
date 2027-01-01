import { performance } from 'perf_hooks'
import kleur from 'kleur'
import { createNewDay, getLastDayNum, setSessionId } from '#utils/files/index.ts'
import { printRunTime } from '#utils/printing/index.ts'
import type { Day, PartNum, RunParams } from '#utils/dataTypes/index.ts'

const defaultDate = new Date()
let sessionId = ''

// JavaScript's Date.getMonth() method returns a zero-based index for months
const defaultMonth = defaultDate.getMonth() + 1
const defaultYear = defaultMonth === 12 ? defaultDate.getFullYear() : defaultDate.getFullYear() - 1

const params: RunParams = {
  year: defaultYear,
  defaultYear: defaultYear,
  day: defaultDate.getDate(),
  defaultDay: defaultDate.getDate(),
  part: 'all',
  isTest: false,
  testPart: 0,
  createNewDay: false,
  saveSessionId: false,
}

let doAllDays = false

const args = process.argv.slice(2)

for (const [index, arg] of args.entries()) {
  if (index === 0 && !Number.isNaN(Number(arg))) {
    params.day = Number(arg)
    continue
  }

  const nextArg = args[index + 1]
  switch (arg) {
    case 'y':
    case '-y':
    case '--year':
      params.year = Number(nextArg)
      break
    case 'd':
    case '-d':
    case '--day':
      params.day = Number(nextArg)
      break
    case 'p':
    case '-p':
    case '--part':
      if (nextArg === '1' || nextArg == '2') {
        params.part = Number(nextArg) as PartNum
      }
      break
    case 't':
    case '-t':
    case '--test':
      params.isTest = true
      if (!isNaN(Number(nextArg))) {
        params.testPart = Number(nextArg)
      }
      break
    case 'a':
    case 'all':
    case '-a':
    case '--all':
      doAllDays = true
      break
    case 'o':
    case '-o':
    case '--other':
      params.other = args.slice(index + 1).reduce((final, arg) => {
        const items = arg.split(':')
        return { ...final, [items[0]]: items[1] }
      }, {})
      break
    case '--newday':
      params.createNewDay = true
      if (!isNaN(Number(nextArg))) {
        params.day = Number(nextArg)
      }
      break
    case '--session':
      params.saveSessionId = true
      if (nextArg !== undefined && !(nextArg.length > 100)) {
        console.log(kleur.red('Session id value in `process.argv` is too short'))
        process.exit(1)
      }
      sessionId = nextArg ?? ''
      break
  }
}

const runDay = async (params: RunParams) => {
  try {
    const dayToRun = (await import(`./${params.year}/${params.day}/index.ts`)) as Day

    const start = performance.now()
    await dayToRun.run(params)

    printRunTime(start, performance.now())
  } catch (error) {
    const dayModule = `/${params.year}/${params.day}/index.ts' imported from`
    if ((error as Error).message.includes(dayModule)) {
      console.error(
        kleur.red(`Cannot find the index.ts for day ${params.day}, year ${params.year}\n`),
      )
    } else {
      console.error(error)
    }
  }
}

if (params.createNewDay) {
  await createNewDay(params)
} else if (params.saveSessionId) {
  if (sessionId === '') {
    // Imported on demand: loading `node:sqlite` prints an experimental warning
    const { captureSessionId } = await import('#utils/files/session.ts')
    await captureSessionId(params.defaultYear)
  } else {
    setSessionId(sessionId)
  }
} else {
  let days: number[] = []

  if (doAllDays) {
    days = Array.from({ length: getLastDayNum(params.year) }, (_, i) => i + 1)
  } else {
    days.push(params.day)
  }

  for (const day of days) {
    await runDay({ ...params, day })
  }
}
